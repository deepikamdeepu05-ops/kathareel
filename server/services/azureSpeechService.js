const sdk = require('microsoft-cognitiveservices-speech-sdk');
const { saveBuffer } = require('./azureStorageService');

function isAzureSpeechConfigured() {
  return Boolean(
    process.env.AZURE_SPEECH_KEY &&
      process.env.AZURE_SPEECH_KEY.trim() &&
      process.env.AZURE_SPEECH_REGION &&
      process.env.AZURE_SPEECH_REGION.trim()
  );
}

function getAzureVoiceForLanguage(language) {
  if (language === 'Kannada') {
    return 'kn-IN-SapnaNeural';
  }
  return 'en-IN-NeerjaNeural';
}

/**
 * Split narration text into <= 180-char chunks for reliable TTS synthesis.
 */
function splitTextForTts(text, maxLen = 180) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const words = cleaned.split(' ');
  const chunks = [];
  let current = '';

  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxLen) {
      if (current) chunks.push(current.trim());
      current = w;
    } else {
      current = current ? `${current} ${w}` : w;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

/**
 * Free Kannada (kn) and Indian English (en-in) MP3 TTS fallback when Azure Speech is not configured.
 */
async function synthesizeFallbackTts({ text, language, storyId, sceneNumber }) {
  const tl = language === 'Kannada' ? 'kn' : 'en-in';
  const chunks = splitTextForTts(text);
  if (chunks.length === 0) {
    return { audioUrl: '', provider: 'browser-speech-fallback', voice: null };
  }

  const buffers = [];
  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
      chunk
    )}&tl=${tl}&client=tw-ob`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }
    const arr = await res.arrayBuffer();
    buffers.push(Buffer.from(arr));
  }

  const mergedBuffer = Buffer.concat(buffers);
  const filename = `${storyId}-scene-${sceneNumber}-${Date.now()}.mp3`;
  const saved = await saveBuffer({
    buffer: mergedBuffer,
    filename,
    subdir: 'audio',
    contentType: 'audio/mpeg',
  });

  return {
    audioUrl: saved.url,
    provider: 'tts-fallback',
    voice: language === 'Kannada' ? 'Kannada TTS (kn-IN)' : 'Indian English TTS (en-IN)',
    storage: saved.storage,
  };
}

/**
 * Synthesize narration audio using Microsoft Azure AI Speech SDK when configured,
 * otherwise using the Kannada/English MP3 TTS fallback so narration and WebM export both have real audio.
 */
async function synthesizeSceneAudio({ text, language = 'English', storyId, sceneNumber }) {
  if (isAzureSpeechConfigured()) {
    const voice = getAzureVoiceForLanguage(language);
    const speechConfig = sdk.SpeechConfig.fromSubscription(
      process.env.AZURE_SPEECH_KEY.trim(),
      process.env.AZURE_SPEECH_REGION.trim()
    );
    speechConfig.speechSynthesisVoiceName = voice;
    speechConfig.speechSynthesisOutputFormat =
      sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

    const synthesizer = new sdk.SpeechSynthesizer(speechConfig, null);

    try {
      const audioBuffer = await new Promise((resolve, reject) => {
        synthesizer.speakTextAsync(
          text,
          (result) => {
            if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
              resolve(Buffer.from(result.audioData));
            } else {
              reject(new Error(result.errorDetails || 'Azure Speech synthesis failed'));
            }
            synthesizer.close();
          },
          (err) => {
            synthesizer.close();
            reject(new Error(String(err)));
          }
        );
      });

      const filename = `${storyId}-scene-${sceneNumber}-${Date.now()}.mp3`;
      const saved = await saveBuffer({
        buffer: audioBuffer,
        filename,
        subdir: 'audio',
        contentType: 'audio/mpeg',
      });

      return {
        audioUrl: saved.url,
        provider: 'azure-speech',
        voice,
        storage: saved.storage,
      };
    } catch (err) {
      console.warn(`[AzureSpeech] Synthesis failed (${err.message}). Falling back to TTS MP3.`);
    }
  }

  try {
    return await synthesizeFallbackTts({ text, language, storyId, sceneNumber });
  } catch (err) {
    console.warn(`[TTS Fallback] Failed (${err.message}). Using browser SpeechSynthesis fallback.`);
    return {
      audioUrl: '',
      provider: 'browser-speech-fallback',
      voice: null,
      message: `TTS error: ${err.message}. Using browser SpeechSynthesis fallback.`,
    };
  }
}

module.exports = {
  isAzureSpeechConfigured,
  getAzureVoiceForLanguage,
  synthesizeSceneAudio,
};
