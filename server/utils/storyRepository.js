const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Story = require('../models/Story');
const { isMongoConnected } = require('../config/db');
const { generateSceneImage } = require('../services/imageService');

const DATA_DIR = path.join(__dirname, '..', 'data');
const JSON_FILE = path.join(DATA_DIR, 'stories.json');

function generateObjectId() {
  return crypto.randomBytes(12).toString('hex');
}

function ensureJsonStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(JSON_FILE)) {
    fs.writeFileSync(JSON_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

function readJsonStories() {
  ensureJsonStore();
  try {
    const raw = fs.readFileSync(JSON_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonStories(stories) {
  ensureJsonStore();
  fs.writeFileSync(JSON_FILE, JSON.stringify(stories, null, 2), 'utf-8');
}

async function listStories({ search = '', language = '' } = {}) {
  if (isMongoConnected()) {
    const query = {};
    if (language && language !== 'All') {
      query.language = language;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { originalText: regex }, { category: regex }];
    }
    return Story.find(query).sort({ updatedAt: -1 }).lean();
  }

  let stories = readJsonStories();
  if (language && language !== 'All') {
    stories = stories.filter((s) => s.language === language);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    stories = stories.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.originalText || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q)
    );
  }
  return stories.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

async function getStoryById(id) {
  if (isMongoConnected()) {
    return Story.findById(id).lean();
  }
  const stories = readJsonStories();
  return stories.find((s) => s._id === id) || null;
}

async function createStory(data) {
  if (isMongoConnected()) {
    const created = await Story.create(data);
    return created.toObject();
  }

  const stories = readJsonStories();
  const now = new Date().toISOString();
  const newStory = {
    _id: generateObjectId(),
    title: data.title,
    originalText: data.originalText,
    language: data.language || 'English',
    category: data.category || 'Traditional Folk Tale',
    duration: Number(data.duration) || 60,
    artStyle: data.artStyle || 'Indian Folk Art',
    moral: data.moral || '',
    scenes: (data.scenes || []).map((sc, idx) => ({
      _id: sc._id || generateObjectId(),
      sceneNumber: sc.sceneNumber || idx + 1,
      title: sc.title,
      narration: sc.narration,
      visualPrompt: sc.visualPrompt,
      subtitle: sc.subtitle,
      duration: sc.duration || 8,
      imageUrl: sc.imageUrl || '',
      audioUrl: sc.audioUrl || '',
    })),
    createdAt: now,
    updatedAt: now,
  };
  stories.unshift(newStory);
  writeJsonStories(stories);
  return newStory;
}

async function updateStory(id, updates) {
  if (isMongoConnected()) {
    const updated = await Story.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();
    return updated;
  }

  const stories = readJsonStories();
  const idx = stories.findIndex((s) => s._id === id);
  if (idx === -1) return null;

  const existing = stories[idx];
  const mergedScenes = Array.isArray(updates.scenes)
    ? updates.scenes.map((sc, i) => ({
        _id: sc._id || generateObjectId(),
        sceneNumber: sc.sceneNumber || i + 1,
        title: sc.title || `Scene ${i + 1}`,
        narration: sc.narration || '',
        visualPrompt: sc.visualPrompt || '',
        subtitle: sc.subtitle || '',
        duration: Number(sc.duration) || 8,
        imageUrl: sc.imageUrl || '',
        audioUrl: sc.audioUrl || '',
      }))
    : existing.scenes;

  const updated = {
    ...existing,
    ...updates,
    scenes: mergedScenes,
    updatedAt: new Date().toISOString(),
  };
  stories[idx] = updated;
  writeJsonStories(stories);
  return updated;
}

async function deleteStory(id) {
  if (isMongoConnected()) {
    const deleted = await Story.findByIdAndDelete(id).lean();
    return Boolean(deleted);
  }
  const stories = readJsonStories();
  const next = stories.filter((s) => s._id !== id);
  if (next.length === stories.length) return false;
  writeJsonStories(next);
  return true;
}

async function seedSampleStoriesIfEmpty() {
  const existing = await listStories();
  if (existing.length > 0) return;

  const samples = [
    {
      title: 'ಪುಣ್ಯಕೋಟಿ ಹಸು ಮತ್ತು ಅರ್ಬುತ ವ್ಯಾಘ್ರ',
      originalText:
        'ಕರ್ನಾಟಕದ ಹಸಿರು ಕಾನನದ ಪಕ್ಕದ ಹಳ್ಳಿಯಲ್ಲಿ ಪುಣ್ಯಕೋಟಿ ಎಂಬ ಸತ್ಯಸಂಧ ಹಸು ವಾಸಿಸುತ್ತಿತ್ತು. ಒಂದು ದಿನ ಹುಲ್ಲು ಮೇಯಲು ಕಾಡಿಗೆ ಹೋದಾಗ ಅರ್ಬುತ ಎಂಬ ಹಸಿದ ಹುಲಿ ಅದನ್ನು ತಡೆಯಿತು. ತನ್ನ ಪುಟ್ಟ ಕರುವಿಗೆ ಹಾಲುಣಿಸಿ ಮರಳಿ ಬರುವುದಾಗಿ ಪುಣ್ಯಕೋಟಿ ಹುಲಿಗೆ ಮಾತು ಕೊಟ್ಟಿತು. ಮನೆಗೆ ಹೋಗಿ ಕರುವಿಗೆ ಪ್ರೀತಿಯಿಂದ ಹಾಲುಣಿಸಿ, ಕೊಟ್ಟ ಮಾತಿನಂತೆ ಹುಲಿಯ ಬಳಿಗೆ ಹಿಂತಿರುಗಿತು. ಹಸುವಿನ ಸತ್ಯನಿಷ್ಠೆಯನ್ನು ಕಂಡು ಹುಲಿಯ ಮನಸ್ಸು ಕರಗಿ, ಪುಣ್ಯಕೋಟಿಯನ್ನು ಗೌರವದಿಂದ ಬಿಟ್ಟುಕೊಟ್ಟಿತು.',
      language: 'Kannada',
      category: 'Traditional Folk Tale',
      duration: 60,
      artStyle: 'Indian Folk Art',
      moral: 'ಕೊಟ್ಟ ಮಾತನ್ನು ಉಳಿಸಿಕೊಳ್ಳುವುದು ಮತ್ತು ಸತ್ಯದ ಹಾದಿಯಲ್ಲಿ ನಡೆಯುವುದು ಅತ್ಯಂತ ಶ್ರೇಷ್ಠ ಗುಣ.',
      scenes: [
        {
          sceneNumber: 1,
          title: 'ಹಳ್ಳಿಯ ಪುಣ್ಯಕೋಟಿ ಹಸು',
          narration: 'ಕರ್ನಾಟಕದ ಹಸಿರು ಕಾನನದ ಪಕ್ಕದ ಹಳ್ಳಿಯಲ್ಲಿ ಪುಣ್ಯಕೋಟಿ ಎಂಬ ಸತ್ಯಸಂಧ ಹಸು ವಾಸಿಸುತ್ತಿತ್ತು.',
          visualPrompt: 'Indian Folk Art illustration of gentle sacred cow Punyakoti in a warm green Karnataka village with huts and banyan trees.',
          subtitle: 'ಹಸಿರು ಹಳ್ಳಿಯಲ್ಲಿ ಪುಣ್ಯಕೋಟಿ ಎಂಬ ಸತ್ಯಸಂಧ ಹಸು ವಾಸಿಸುತ್ತಿತ್ತು.',
          duration: 12,
        },
        {
          sceneNumber: 2,
          title: 'ಕಾಡಿನಲ್ಲಿ ಹುಲಿಯ ಭೇಟಿ',
          narration: 'ಒಂದು ದಿನ ಹುಲ್ಲು ಮೇಯಲು ಕಾಡಿಗೆ ಹೋದಾಗ ಅರ್ಬುತ ಎಂಬ ಹಸಿದ ಹುಲಿ ಅದನ್ನು ತಡೆಯಿತು.',
          visualPrompt: 'Indian Folk Art illustration of striped jungle tiger meeting the gentle cow in a lush banyan forest.',
          subtitle: 'ಕಾಡಿನಲ್ಲಿ ಅರ್ಬುತ ಎಂಬ ಹಸಿದ ಹುಲಿ ಪುಣ್ಯಕೋಟಿಯನ್ನು ತಡೆಯಿತು.',
          duration: 12,
        },
        {
          sceneNumber: 3,
          title: 'ಕರುವಿಗಾಗಿ ಕೊಟ್ಟ ಮಾತು',
          narration: 'ತನ್ನ ಪುಟ್ಟ ಕರುವಿಗೆ ಹಾಲುಣಿಸಿ ಮರಳಿ ಬರುವುದಾಗಿ ಪುಣ್ಯಕೋಟಿ ಹುಲಿಗೆ ಮಾತು ಕೊಟ್ಟಿತು.',
          visualPrompt: 'Indian Folk Art illustration of gentle cow speaking calmly in the forest at golden hour.',
          subtitle: 'ಕರುವಿಗೆ ಹಾಲುಣಿಸಿ ಮರಳಿ ಬರುವುದಾಗಿ ಪುಣ್ಯಕೋಟಿ ಮಾತು ಕೊಟ್ಟಿತು.',
          duration: 12,
        },
        {
          sceneNumber: 4,
          title: 'ಸತ್ಯದ ಮರಳುವಿಕೆ',
          narration: 'ಮನೆಗೆ ಹೋಗಿ ಕರುವಿಗೆ ಪ್ರೀತಿಯಿಂದ ಹಾಲುಣಿಸಿ, ಕೊಟ್ಟ ಮಾತಿನಂತೆ ಹುಲಿಯ ಬಳಿಗೆ ಹಿಂತಿರುಗಿತು.',
          visualPrompt: 'Indian Folk Art illustration of cow returning through village river and hills under twilight.',
          subtitle: 'ಕೊಟ್ಟ ಮಾತಿನಂತೆ ಪುಣ್ಯಕೋಟಿ ಹುಲಿಯ ಬಳಿಗೆ ಹಿಂತಿರುಗಿತು.',
          duration: 12,
        },
        {
          sceneNumber: 5,
          title: 'ಸತ್ಯಕ್ಕೆ ಸಿಕ್ಕ ಜಯ',
          narration: 'ಹಸುವಿನ ಸತ್ಯನಿಷ್ಠೆಯನ್ನು ಕಂಡು ಹುಲಿಯ ಮನಸ್ಸು ಕರಗಿ, ಪುಣ್ಯಕೋಟಿಯನ್ನು ಗೌರವದಿಂದ ಬಿಟ್ಟುಕೊಟ್ಟಿತು.',
          visualPrompt: 'Indian Folk Art illustration of tiger bowing respectfully to Punyakoti cow in golden sunrise.',
          subtitle: 'ಸತ್ಯನಿಷ್ಠೆಯನ್ನು ಕಂಡು ಹುಲಿ ಪುಣ್ಯಕೋಟಿಯನ್ನು ಗೌರವದಿಂದ ಬಿಟ್ಟುಕೊಟ್ಟಿತು.',
          duration: 12,
        },
      ],
    },
    {
      title: 'The Clever Rabbit and the Boastful Lion',
      originalText:
        'In a sunlit forest near a quiet Karnataka village, a proud lion troubled all the animals every day. The wise animals held a meeting beneath the ancient banyan tree and agreed to send one animal each day. When it was the little rabbit’s turn, he walked slowly and arrived at noon. Furious, the lion roared, and the rabbit calmly said another lion had stopped him inside a deep stone well. Looking into the well, the lion saw his own reflection, leaped in to fight it, and the forest lived in peace forever.',
      language: 'English',
      category: 'Animal Story',
      duration: 60,
      artStyle: 'Storybook',
      moral: 'Calm wisdom and presence of mind can overcome even the mightiest brute force.',
      scenes: [
        {
          sceneNumber: 1,
          title: 'The Boastful Lion',
          narration: 'In a sunlit forest near a quiet village, a proud lion troubled all the animals every day.',
          visualPrompt: 'Storybook illustration of majestic golden lion in a lush banyan forest near Indian village huts.',
          subtitle: 'A proud lion troubled all the forest animals every day.',
          duration: 12,
        },
        {
          sceneNumber: 2,
          title: 'Meeting Beneath the Banyan',
          narration: 'The wise animals gathered beneath the ancient banyan tree to find a peaceful solution.',
          visualPrompt: 'Storybook illustration of forest animals gathered under an ancient banyan tree.',
          subtitle: 'Animals gathered beneath the banyan tree for a peaceful plan.',
          duration: 12,
        },
        {
          sceneNumber: 3,
          title: 'The Little Rabbit’s Turn',
          narration: 'When it was the clever little rabbit’s turn, he walked slowly and arrived at noon.',
          visualPrompt: 'Storybook illustration of clever little rabbit walking along a forest path in bright sun.',
          subtitle: 'The clever rabbit walked slowly and arrived at noon.',
          duration: 12,
        },
        {
          sceneNumber: 4,
          title: 'Secret of the Stone Well',
          narration: 'The rabbit calmly told the lion that another rival lion lived inside a deep stone well.',
          visualPrompt: 'Storybook illustration of clever rabbit pointing toward a village stone well with water.',
          subtitle: 'The rabbit spoke of a rival lion inside the deep stone well.',
          duration: 12,
        },
        {
          sceneNumber: 5,
          title: 'Wisdom Wins Peace',
          narration: 'Seeing his own reflection in the water, the lion leaped into the well, and the forest cheered in peace.',
          visualPrompt: 'Storybook illustration of lion at the stone river well while joyful rabbit celebrates.',
          subtitle: 'Wisdom triumphed, and the forest lived in peace forever.',
          duration: 12,
        },
      ],
    },
  ];

  for (const sample of samples) {
    const created = await createStory(sample);
    const updatedScenes = [];
    for (const sc of created.scenes) {
      const img = await generateSceneImage({
        storyId: created._id,
        sceneNumber: sc.sceneNumber,
        storyTitle: created.title,
        sceneTitle: sc.title,
        visualPrompt: sc.visualPrompt,
        narration: sc.narration,
        artStyle: created.artStyle,
      });
      updatedScenes.push({ ...sc, imageUrl: img.imageUrl });
    }
    await updateStory(created._id, { scenes: updatedScenes });
  }
  console.log('[Seed] Initialized 2 sample Kannada & English folk tales.');
}

module.exports = {
  listStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory,
  seedSampleStoriesIfEmpty,
  generateObjectId,
};
