const { AzureOpenAI } = require('openai');

function isAzureOpenAIConfigured() {
  return Boolean(
    process.env.AZURE_OPENAI_ENDPOINT &&
      process.env.AZURE_OPENAI_ENDPOINT.trim() &&
      process.env.AZURE_OPENAI_API_KEY &&
      process.env.AZURE_OPENAI_API_KEY.trim() &&
      process.env.AZURE_OPENAI_DEPLOYMENT &&
      process.env.AZURE_OPENAI_DEPLOYMENT.trim()
  );
}

function getTargetSceneCount(duration, sentenceCount = 6) {
  if (sentenceCount >= 7) return Math.min(10, sentenceCount);
  if (duration <= 30) return Math.max(5, sentenceCount);
  if (duration >= 90) return Math.max(8, sentenceCount);
  return Math.max(6, sentenceCount);
}

/**
 * Split user-provided story text into meaningful sentences for both Kannada and English.
 */
function splitIntoSentences(text) {
  const cleaned = (text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];

  const rawParts = cleaned
    .split(/(?<=[.!?।॥])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawParts.length >= 5) {
    return rawParts;
  }

  const expanded = [];
  for (const part of rawParts) {
    if (part.length > 85 && /[,;:]/.test(part)) {
      const subParts = part
        .split(/(?<=[,;:])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 10);
      if (subParts.length > 1) {
        expanded.push(...subParts);
        continue;
      }
    }
    expanded.push(part);
  }

  return expanded.length > 0 ? expanded : [cleaned];
}

// Story-independent entity & setting dictionary (Kannada + English)
const CHARACTER_RULES = [
  { id: 'king', keys: ['king', 'queen', 'prince', 'princess', 'emperor', 'minister', 'ರಾಜ', 'ರಾಣಿ', 'ಮಂತ್ರಿ', 'ರಾಜಕುಮಾರ'], label: 'royal ruler in traditional silk attire and golden crown' },
  { id: 'sage', keys: ['sage', 'monk', 'guru', 'hermit', 'wise man', 'old man', 'grandmother', 'grandpa', 'ಋಷಿ', 'ಗುರು', 'ಅಜ್ಜಿ', 'ತಾತ', 'ವೃದ್ಧ'], label: 'wise elder in warm saffron shawl with wooden staff' },
  { id: 'farmer', keys: ['farmer', 'villager', 'woodcutter', 'potter', 'fisherman', 'merchant', 'shepherd', 'ರೈತ', 'ಬಡಗಿ', 'ಮೀನುಗಾರ', 'ವ್ಯಾಪಾರಿ'], label: 'village artisan in cotton dhoti and colorful turban' },
  { id: 'child', keys: ['boy', 'girl', 'child', 'children', 'kid', 'student', 'ಹುಡುಗ', 'ಹುಡುಗಿ', 'ಮಗು', 'ಮಕ್ಕಳು', 'ವಿದ್ಯಾರ್ಥಿ'], label: 'curious young child in bright festive tunic' },
  { id: 'adventurer', keys: ['traveler', 'explorer', 'hero', 'knight', 'hunter', 'astronaut', 'pirate', 'ಪ್ರಯಾಣಿಕ', 'ಸಾಹಸಿ', 'ಬೇಟೆಗಾರ'], label: 'brave explorer wearing a satchel and cloak' },
  { id: 'calf', keys: ['calf', 'baby cow', 'ಕರು'], label: 'adorable little cream-white calf' },
  { id: 'cow', keys: ['cow', 'bull', 'ox', 'punyakoti', 'ಹಸು', 'ಗೋವು', 'ಪುಣ್ಯಕೋಟಿ', 'ಎತ್ತು'], label: 'gentle white-and-ochre cow with flower garland' },
  { id: 'tiger', keys: ['tiger', 'leopard', 'panther', 'ಹುಲಿ', 'ಚಿರತೆ', 'ವ್ಯಾಘ್ರ'], label: 'bold striped orange tiger' },
  { id: 'lion', keys: ['lion', 'ಸಿಂಹ'], label: 'golden-maned lion' },
  { id: 'elephant', keys: ['elephant', 'ಆನೆ'], label: 'decorated grey elephant with forehead tilak' },
  { id: 'rabbit', keys: ['rabbit', 'hare', 'bunny', 'ಮೊಲ'], label: 'quick cream-white rabbit with long ears' },
  { id: 'fox', keys: ['fox', 'jackal', 'wolf', 'dog', 'ನರಿ', 'ತೋಳ', 'ನಾಯಿ'], label: 'clever russet fox with bushy tail' },
  { id: 'monkey', keys: ['monkey', 'ape', 'ಕೋತಿ', 'ಮಂಗ'], label: 'playful brown monkey' },
  { id: 'bird', keys: ['crow', 'sparrow', 'parrot', 'eagle', 'owl', 'swan', 'duck', 'peacock', 'bird', 'ಕಾಗೆ', 'ಗುಬ್ಬಚ್ಚಿ', 'ಗಿಳಿ', 'ನವಿಲು', 'ಹಕ್ಕಿ', 'ಹಂಸ'], label: 'expressive colorful bird' },
  { id: 'fish', keys: ['fish', 'turtle', 'tortoise', 'frog', 'crocodile', 'ಮೀನು', 'ಆಮೆ', 'ಕಪ್ಪೆ', 'ಮೊಸಳೆ'], label: 'gleaming river creature' },
  { id: 'dragon', keys: ['dragon', 'monster', 'giant', 'fairy', 'angel', 'genie', 'ಡ್ರ್ಯಾಗನ್', 'ರಾಕ್ಷಸ', 'ದೇವತೆ'], label: 'mythical winged creature' },
  { id: 'deer', keys: ['deer', 'horse', 'goat', 'sheep', 'ಜಿಂಕೆ', 'ಕುದುರೆ', 'ಮೇಕೆ', 'ಕುರಿ'], label: 'graceful spotted deer or steed' },
];

const LOCATION_RULES = [
  { id: 'garden', keys: ['garden', 'yard', 'meadow', 'flower', 'seed', 'plant', 'ತೋಟ', 'ಹೂವು', 'ಬೀಜ', 'ಗಿಡ'], label: 'vibrant magical garden with soil beds and flowers' },
  { id: 'palace', keys: ['palace', 'castle', 'court', 'throne', 'kingdom', 'ಅರಮನೆ', 'ಸಿಂಹಾಸನ', 'ರಾಜ್ಯ'], label: 'grand palace courtyard with arches' },
  { id: 'temple', keys: ['temple', 'shrine', 'prayer', 'altar', 'ದೇವಸ್ಥಾನ', 'ಗುಡಿ'], label: 'carved stone temple with glowing oil lamps' },
  { id: 'river', keys: ['river', 'lake', 'pond', 'ocean', 'sea', 'stream', 'well', 'boat', 'island', 'ನದಿ', 'ಕೆರೆ', 'ಸಮುದ್ರ', 'ಬಾವಿ', 'ದೋಣಿ'], label: 'shimmering water body with ripples' },
  { id: 'mountain', keys: ['mountain', 'hill', 'cave', 'cliff', 'peak', 'valley', 'ಬೆಟ್ಟ', 'ಪರ್ವತ', 'ಗುಹೆ'], label: 'misty mountain peaks and rocky trail' },
  { id: 'forest', keys: ['forest', 'jungle', 'woods', 'banyan', 'tree', 'ಕಾಡು', 'ಅರಣ್ಯ', 'ಮರ'], label: 'lush green forest canopy' },
  { id: 'village', keys: ['village', 'hut', 'home', 'farm', 'field', 'market', 'school', 'ಹಳ್ಳಿ', 'ಮನೆ', 'ಹೊಲ', 'ಶಾಲೆ'], label: 'warm sunlit village with cottages' },
];

const OBJECT_RULES = [
  { id: 'seed', keys: ['seed', 'seeds', 'sprout', 'sapling', 'ಬೀಜ', 'ಸಸಿ'], label: 'glowing magic seeds' },
  { id: 'watering_can', keys: ['watering can', 'can', 'water', 'bucket', 'sprinkle', 'ನೀರು', 'ಬಕೆಟ್'], label: 'watering can' },
  { id: 'pot', keys: ['pot', 'pitcher', 'jar', 'vessel', 'ಹೂಜಿ', 'ಮಡಕೆ', 'ಕೊಡ'], label: 'terracotta water pitcher' },
  { id: 'treasure', keys: ['gold', 'coin', 'jewel', 'treasure', 'crown', 'diamond', 'ಚಿನ್ನ', 'ನಾಣ್ಯ', 'ರತ್ನ', 'ನಿಧಿ'], label: 'glittering golden treasure' },
  { id: 'book', keys: ['book', 'scroll', 'letter', 'map', 'ಪುಸ್ತಕ', 'ಓಲೆ', 'ನಕ್ಷೆ'], label: 'ancient palm-leaf scroll or book' },
  { id: 'magic', keys: ['magic', 'magical', 'wand', 'star', 'crystal', 'potion', 'wish', 'ಮಾಂತ್ರಿಕ', 'ನಕ್ಷತ್ರ'], label: 'glowing magical starlight' },
  { id: 'food', keys: ['fruit', 'fruits', 'mango', 'apple', 'carrot', 'berry', 'bread', 'rice', 'milk', 'honey', 'ಹಣ್ಣು', 'ಮಾವು', 'ಹಾಲು', 'ಜೇನು'], label: 'ripe colorful fruits' },
  { id: 'boat', keys: ['boat', 'ship', 'raft', 'ದೋಣಿ', 'ಹಡಗು'], label: 'wooden river boat' },
];

function detectEntities(text, rules) {
  const lower = (text || '').toLowerCase();
  return rules.filter((r) =>
    r.keys.some((k) => {
      if (/^[a-z\s]+$/.test(k)) {
        const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`\\b${escaped}s?\\b`).test(lower);
      }
      return lower.includes(k);
    })
  );
}

function detectAction(text) {
  const lower = (text || '').toLowerCase();
  if (/cry|crying|cried|weep|tears|sad|sorrow|ಅಳು|ಅತ್ತಿತು|ದುಃಖ/.test(lower)) return 'crying';
  if (/jump|jumped|leap|leaped|pounce|sprang|ಜಿಗಿ|ಹಾರಿದ/.test(lower)) return 'jumping';
  if (/graze|grazing|eat|eating|drink|drinking|nursed|fed|milk|ಮೇಯ|ತಿನ್ನು|ಕುಡಿ|ಹಾಲುಣಿಸಿ/.test(lower)) return 'grazing';
  if (/plant|sow|dig|buried|seed|ನೆಟ್ಟ|ಬಿತ್ತಿ/.test(lower)) return 'planting';
  if (/watered|watering|pour|sprinkle|rain|ನೀರು ಹಾಕ|ಮಳೆ/.test(lower)) return 'watering';
  if (/grow|grew|bloom|sprout|blossom|tall|ಬೆಳೆ|ಅರಳಿ/.test(lower)) return 'growing';
  if (/fall|fell|drop|dropped|ripe|picked|harvest|ಬಿದ್ದ|ಹಣ್ಣು/.test(lower)) return 'falling';
  if (/\bsit\b|\bsat\b|\brest\b|\bresting\b|ಕುಳಿತ|ವಿಶ್ರಮ/.test(lower)) return 'sitting';
  if (/run|ran|hop|hopped|chase|ಓಡ/.test(lower)) return 'running';
  if (/walk|walked|travel|went|journey|return|returned|fly|flew|climb|ಹೋದ|ಬಂದ|ನಡೆದ|ಮರಳಿ|ಹಿಂತಿರುಗ|ಹಾರಿದ/.test(lower)) return 'traveling';
  if (/meet|met|talk|said|asked|replied|spoke|helped|shared|requested|promised|ಭೇಟಿ|ಹೇಳಿದ|ಮಾತನಾಡ|ಮಾತು ಕೊಟ್ಟ/.test(lower)) return 'interacting';
  if (/sleep|night|moon|star|dream|dark|ರಾತ್ರಿ|ಚಂದ್ರ|ನಿದ್ರೆ/.test(lower)) return 'nighttime';
  if (/happy|celebrat|won|joy|smile|laugh|peace|dance|forgave|melted|bowed|ಸಂತೋಷ|ಜಯ|ನಗು|ಶಾಂತಿ|ಕರಗಿ|ಬಿಟ್ಟುಕೊಟ್ಟ/.test(lower)) return 'celebrating';
  if (/danger|fear|roar|storm|fight|trap|stopped|blocked|hungry|ತಡೆಯಿತು|ಗರ್ಜಿಸ|ಹಸಿದ|ಭಯ|ಸಂಕಷ್ಟ|ಕೋಪ/.test(lower)) return 'tension';
  return 'storytelling';
}

function makeSubtitle(text) {
  const clean = (text || '').trim();
  if (clean.length <= 95) return clean;
  const cut = clean.slice(0, 92);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 50 ? cut.slice(0, lastSpace) : cut) + '...';
}

function buildDynamicSceneTitle(index, total, language, sceneChars, sceneLocs, action) {
  if (language === 'Kannada') {
    if (index === 0) return 'ಕಥೆಯ ಆರಂಭ';
    if (index === total - 1) return 'ಕಥೆಯ ನೀತಿ ಮತ್ತು ಫಲ';
    const actionMap = {
      traveling: 'ಪ್ರಯಾಣದ ಹಾದಿ',
      interacting: 'ಮುಖಾಮುಖಿ ಮತ್ತು ಮಾತುಕತೆ',
      nighttime: 'ರಾತ್ರಿಯ ಸನ್ನಿವೇಶ',
      celebrating: 'ಸಂತೋಷದ ಕ್ಷಣ',
      tension: 'ಸವಾಲು ಮತ್ತು ಧೈರ್ಯ',
      storytelling: `ದೃಶ್ಯ ${index + 1}`,
    };
    return actionMap[action] || `ದೃಶ್ಯ ${index + 1}`;
  }

  if (index === 0) return 'Beginning of the Tale';
  if (index === total - 1) return 'Resolution & Moral';
  const actor = sceneChars[0]?.id
    ? sceneChars[0].id.charAt(0).toUpperCase() + sceneChars[0].id.slice(1)
    : '';
  const place = sceneLocs[0]?.id
    ? sceneLocs[0].id.charAt(0).toUpperCase() + sceneLocs[0].id.slice(1)
    : '';
  if (action === 'traveling' && actor) return `${actor}'s Journey`;
  if (action === 'interacting' && actor) return `${actor}'s Encounter`;
  if (action === 'tension') return 'The Turning Point';
  if (action === 'celebrating') return 'A Joyful Triumph';
  if (place) return `At the ${place}`;
  return `Scene ${index + 1}`;
}

/**
 * Story-independent local story-processing engine:
 * 1. Analyzes the full story to build a consistent character/location/object cast.
 * 2. Splits user text into 5-8 chronological scenes.
 * 3. Creates unique visualPrompts per scene referencing consistent characters + scene-specific actions.
 */
function processStoryLocally({ title, originalText, language, category, duration, artStyle }) {
  const sentences = splitIntoSentences(originalText);
  const targetCount = getTargetSceneCount(Number(duration) || 60, sentences.length);

  // Story-wide cast & setting extraction for character consistency
  const fullText = `${title} ${originalText}`;
  const storyCharacters = detectEntities(fullText, CHARACTER_RULES);
  const storyLocations = detectEntities(fullText, LOCATION_RULES);
  const storyObjects = detectEntities(fullText, OBJECT_RULES);

  const chunks = [];
  if (sentences.length >= targetCount) {
    for (let i = 0; i < targetCount; i++) {
      const start = Math.floor((i * sentences.length) / targetCount);
      const end = Math.floor(((i + 1) * sentences.length) / targetCount);
      chunks.push(sentences.slice(start, Math.max(start + 1, end)).join(' '));
    }
  } else {
    const working = [...sentences];
    while (working.length < targetCount) {
      let longestIdx = 0;
      for (let i = 1; i < working.length; i++) {
        if (working[i].length > working[longestIdx].length) longestIdx = i;
      }
      const target = working[longestIdx];
      const words = target.split(/\s+/);
      if (words.length >= 8) {
        const mid = Math.ceil(words.length / 2);
        working.splice(longestIdx, 1, words.slice(0, mid).join(' '), words.slice(mid).join(' '));
      } else if (working.length === 1) {
        working.unshift(
          language === 'Kannada'
            ? `${title} — ನಮ್ಮ ಕಥೆಯ ಆರಂಭ.`
            : `${title} — our story begins.`
        );
      } else {
        working.push(
          language === 'Kannada'
            ? `ಈ ಕಥೆಯು ಉತ್ತಮ ಮೌಲ್ಯ ಮತ್ತು ಬುದ್ಧಿವಂತಿಕೆಯನ್ನು ಕಲಿಸುತ್ತದೆ.`
            : `And so, the tale leaves us with a lasting lesson.`
        );
      }
    }
    chunks.push(...working.slice(0, targetCount));
  }

  const totalDuration = Number(duration) || 60;
  const baseDur = Math.floor(totalDuration / chunks.length);
  let remainder = totalDuration - baseDur * chunks.length;

  const scenes = chunks.map((narration, idx) => {
    const dur = baseDur + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;

    const sceneChars = detectEntities(narration, CHARACTER_RULES);
    const activeChars = sceneChars.length > 0 ? sceneChars : storyCharacters.slice(0, 2);

    const sceneLocs = detectEntities(narration, LOCATION_RULES);
    const activeLoc = sceneLocs[0] || storyLocations[idx % Math.max(1, storyLocations.length)] || { id: 'village', label: 'warm sunlit village landscape' };

    const sceneObjs = detectEntities(narration, OBJECT_RULES);
    const activeObjs = sceneObjs.length > 0 ? sceneObjs : storyObjects.slice(0, 1);

    const action = detectAction(narration);
    const sceneTitle = buildDynamicSceneTitle(idx, chunks.length, language, activeChars, sceneLocs, action);

    const charDesc = activeChars.length > 0
      ? activeChars.map((c) => c.label).join(' and ')
      : 'expressive folk-tale storyteller';
    const objDesc = activeObjs.length > 0 ? ` featuring ${activeObjs.map((o) => o.label).join(', ')}` : '';

    // Encode structured tags in visualPrompt so imageService renders exact consistent characters & setting
    const visualPrompt = `${artStyle} illustration (${category}, Scene ${idx + 1}/${chunks.length}): ${charDesc} ${action} in ${activeLoc.label}${objDesc}. [actors:${activeChars.map((c) => c.id).join(',') || 'storyteller'}|loc:${activeLoc.id}|objs:${activeObjs.map((o) => o.id).join(',')}|action:${action}]`;

    return {
      sceneNumber: idx + 1,
      title: sceneTitle,
      narration: narration.trim(),
      visualPrompt,
      subtitle: makeSubtitle(narration),
      duration: Math.max(3, dur),
      imageUrl: '',
      audioUrl: '',
    };
  });

  const lastSentence = sentences[sentences.length - 1] || '';
  const moral =
    language === 'Kannada'
      ? lastSentence.length > 15 && lastSentence.length < 140
        ? lastSentence
        : 'ಸತ್ಯ, ದಯೆ ಮತ್ತು ಬುದ್ಧಿವಂತಿಕೆ ಯಾವಾಗಲೂ ದಾರಿದೀಪವಾಗುತ್ತವೆ.'
      : lastSentence.length > 15 && lastSentence.length < 140
        ? lastSentence
        : 'Wisdom, kindness, and courage always light the way forward.';

  return {
    scenes,
    moral,
    provider: 'local-fallback',
  };
}

/**
 * Process a story into structured scenes using Azure OpenAI when configured,
 * otherwise using the story-independent local story-processing engine.
 */
async function generateStoryScenes({ title, originalText, language, category, duration, artStyle }) {
  if (!isAzureOpenAIConfigured()) {
    return processStoryLocally({ title, originalText, language, category, duration, artStyle });
  }

  const targetCount = getTargetSceneCount(Number(duration) || 60);

  try {
    const client = new AzureOpenAI({
      endpoint: process.env.AZURE_OPENAI_ENDPOINT.trim(),
      apiKey: process.env.AZURE_OPENAI_API_KEY.trim(),
      deployment: process.env.AZURE_OPENAI_DEPLOYMENT.trim(),
      apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-08-01-preview',
    });

    const systemPrompt = `You are an expert Kannada and English storyteller and storyboard director.
Analyze the entire story first to identify all recurring characters, animals, objects, and locations, and keep character appearances consistent across every scene.
Divide the story into ${targetCount} chronological scenes totaling approximately ${duration} seconds.
Return ONLY valid JSON:
{
  "moral": "short 1-sentence moral in ${language}",
  "scenes": [
    {
      "sceneNumber": 1,
      "title": "short scene title in ${language}",
      "narration": "engaging narration in ${language} (1-2 sentences)",
      "visualPrompt": "detailed ${artStyle} visual description in English naming the exact consistent characters, their clothing/colors, action, objects, and setting",
      "subtitle": "concise subtitle in ${language} (max 95 chars)",
      "duration": 10
    }
  ]
}`;

    const userPrompt = `Title: ${title}
Language: ${language}
Category: ${category}
Target Duration: ${duration} seconds
Art Style: ${artStyle}
Story:
${originalText}`;

    const response = await client.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT.trim(),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const content = response.choices?.[0]?.message?.content;
    const parsed = JSON.parse(content);

    if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      throw new Error('Azure OpenAI returned empty scenes');
    }

    const scenes = parsed.scenes.map((s, idx) => ({
      sceneNumber: idx + 1,
      title: String(s.title || `Scene ${idx + 1}`).trim(),
      narration: String(s.narration || '').trim(),
      visualPrompt: String(s.visualPrompt || `${artStyle} story scene`).trim(),
      subtitle: makeSubtitle(String(s.subtitle || s.narration || '')),
      duration: Math.max(3, Math.min(30, Number(s.duration) || Math.round(duration / parsed.scenes.length))),
      imageUrl: '',
      audioUrl: '',
    }));

    return {
      scenes,
      moral: String(parsed.moral || '').trim(),
      provider: 'azure-openai',
    };
  } catch (err) {
    console.warn(`[AzureOpenAI] Failed (${err.message}). Using local story-processing fallback.`);
    return processStoryLocally({ title, originalText, language, category, duration, artStyle });
  }
}

module.exports = {
  isAzureOpenAIConfigured,
  generateStoryScenes,
};
