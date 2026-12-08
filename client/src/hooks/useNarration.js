import { useCallback, useEffect, useRef, useState } from 'react';

export function useNarration(language = 'English') {
  const [voices, setVoices] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const [selectedVoiceName, setSelectedVoiceName] = useState('');
  const [narrationSource, setNarrationSource] = useState('browser-speech-fallback');
  const [volume, setVolumeState] = useState(1.0);

  const audioRef = useRef(null);
  const volumeRef = useRef(1.0);

  const setVolume = useCallback((v) => {
    const clamped = Math.max(0, Math.min(1, Number(v)));
    volumeRef.current = clamped;
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      setVoices(list);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const pickBestVoice = useCallback(
    (lang) => {
      if (!voices.length) return null;
      if (lang === 'Kannada') {
        return (
          voices.find((v) => v.lang.toLowerCase().startsWith('kn')) ||
          voices.find((v) => v.lang.toLowerCase().includes('in')) ||
          voices[0]
        );
      }
      return (
        voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
        voices[0]
      );
    },
    [voices]
  );

  useEffect(() => {
    const v = pickBestVoice(language);
    setSelectedVoiceName(v ? `${v.name} (${v.lang})` : 'Default Browser Voice');
  }, [language, pickBestVoice]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveKey(null);
  }, []);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  const speak = useCallback(
    ({ text, audioUrl = '', key = 'default', lang = language, onEnd }) => {
      stop();

      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.volume = volumeRef.current;
        audioRef.current = audio;
        setNarrationSource('azure-speech');
        setActiveKey(key);
        setIsSpeaking(true);
        setIsPaused(false);

        audio.onended = () => {
          setIsSpeaking(false);
          setIsPaused(false);
          setActiveKey(null);
          if (onEnd) onEnd();
        };
        audio.onerror = () => {
          setIsSpeaking(false);
          setActiveKey(null);
        };
        audio.play().catch(() => {
          setIsSpeaking(false);
          setActiveKey(null);
        });
        return;
      }

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (onEnd) onEnd();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text || '');
      const voice = pickBestVoice(lang);
      if (voice) utterance.voice = voice;
      utterance.lang = lang === 'Kannada' ? 'kn-IN' : 'en-IN';
      utterance.rate = 0.95;
      utterance.pitch = 1.02;

      setNarrationSource('browser-speech-fallback');
      setActiveKey(key);
      setIsSpeaking(true);
      setIsPaused(false);

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setActiveKey(null);
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setActiveKey(null);
      };

      window.speechSynthesis.speak(utterance);
    },
    [language, pickBestVoice, stop]
  );

  const togglePause = useCallback(() => {
    if (audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play();
        setIsPaused(false);
      } else {
        audioRef.current.pause();
        setIsPaused(true);
      }
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    }
  }, []);

  return {
    speak,
    stop,
    togglePause,
    isSpeaking,
    isPaused,
    activeKey,
    selectedVoiceName,
    narrationSource,
    volume,
    setVolume,
    speechSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
  };
}
