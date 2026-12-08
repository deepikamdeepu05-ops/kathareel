const repo = require('../utils/storyRepository');
const { getStorageMode } = require('../config/db');
const { generateStoryScenes, isAzureOpenAIConfigured } = require('../services/azureOpenAIService');
const { generateSceneImage, isImageApiConfigured } = require('../services/imageService');
const {
  synthesizeSceneAudio,
  isAzureSpeechConfigured,
  getAzureVoiceForLanguage,
} = require('../services/azureSpeechService');
const { isAzureStorageConfigured } = require('../services/azureStorageService');

exports.getHealth = async (req, res) => {
  res.json({
    success: true,
    service: 'KathaReel API',
    status: 'ok',
    storageMode: getStorageMode(),
    services: {
      azureOpenAI: isAzureOpenAIConfigured() ? 'configured' : 'local-fallback',
      azureSpeech: isAzureSpeechConfigured() ? 'configured' : 'browser-speech-fallback',
      azureStorage: isAzureStorageConfigured() ? 'configured' : 'local-file',
      imageGeneration: isImageApiConfigured() ? 'configured' : 'local-svg',
    },
    timestamp: new Date().toISOString(),
  });
};

exports.createStory = async (req, res, next) => {
  try {
    const { title, originalText, language, category, duration, artStyle, moral, scenes } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Story title is required.' });
    }
    if (!originalText || String(originalText).trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Story text must be at least 20 characters long.',
      });
    }

    const story = await repo.createStory({
      title: String(title).trim(),
      originalText: String(originalText).trim(),
      language: language === 'Kannada' ? 'Kannada' : 'English',
      category: category || 'Traditional Folk Tale',
      duration: [30, 60, 90].includes(Number(duration)) ? Number(duration) : 60,
      artStyle: artStyle || 'Indian Folk Art',
      moral: moral ? String(moral).trim() : '',
      scenes: Array.isArray(scenes) ? scenes : [],
    });

    res.status(201).json({
      success: true,
      storageMode: getStorageMode(),
      data: story,
    });
  } catch (err) {
    next(err);
  }
};

exports.getStories = async (req, res, next) => {
  try {
    const { search, language } = req.query;
    const stories = await repo.listStories({ search, language });
    res.json({
      success: true,
      storageMode: getStorageMode(),
      count: stories.length,
      data: stories,
    });
  } catch (err) {
    next(err);
  }
};

exports.getStoryById = async (req, res, next) => {
  try {
    const story = await repo.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }
    res.json({
      success: true,
      storageMode: getStorageMode(),
      data: story,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateStory = async (req, res, next) => {
  try {
    const story = await repo.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }

    const allowed = ['title', 'originalText', 'language', 'category', 'duration', 'artStyle', 'moral', 'scenes'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (Array.isArray(updates.scenes)) {
      updates.scenes = updates.scenes.map((sc, idx) => ({
        ...sc,
        sceneNumber: idx + 1,
      }));
    }

    const updated = await repo.updateStory(req.params.id, updates);
    res.json({
      success: true,
      storageMode: getStorageMode(),
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteStory = async (req, res, next) => {
  try {
    const deleted = await repo.deleteStory(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }
    res.json({
      success: true,
      message: 'Story deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

exports.generateScenes = async (req, res, next) => {
  try {
    const story = await repo.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }

    const result = await generateStoryScenes({
      title: story.title,
      originalText: story.originalText,
      language: story.language,
      category: story.category,
      duration: story.duration,
      artStyle: story.artStyle,
    });

    const updated = await repo.updateStory(story._id, {
      scenes: result.scenes,
      moral: result.moral || story.moral,
    });

    res.json({
      success: true,
      provider: result.provider,
      storageMode: getStorageMode(),
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.generateImages = async (req, res, next) => {
  try {
    const story = await repo.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }
    if (!story.scenes || story.scenes.length === 0) {
      return res.status(400).json({ success: false, message: 'Generate scenes before generating images.' });
    }

    const { sceneId, variation } = req.body || {};
    let lastProvider = 'local-svg';

    const updatedScenes = [];
    for (let i = 0; i < story.scenes.length; i++) {
      const sc = story.scenes[i];
      const shouldGenerate = !sceneId || String(sc._id) === String(sceneId);

      if (shouldGenerate) {
        const img = await generateSceneImage({
          storyId: story._id,
          sceneNumber: sc.sceneNumber || i + 1,
          storyTitle: story.title,
          sceneTitle: sc.title,
          visualPrompt: sc.visualPrompt,
          narration: sc.narration,
          artStyle: story.artStyle,
          variation: Number(variation) || (sceneId ? Math.floor(Math.random() * 5) + 1 : 0),
        });
        lastProvider = img.provider;
        updatedScenes.push({ ...sc, imageUrl: img.imageUrl });
      } else {
        updatedScenes.push(sc);
      }
    }

    const updated = await repo.updateStory(story._id, { scenes: updatedScenes });
    res.json({
      success: true,
      provider: lastProvider,
      storageMode: getStorageMode(),
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.generateAudio = async (req, res, next) => {
  try {
    const story = await repo.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }
    if (!story.scenes || story.scenes.length === 0) {
      return res.status(400).json({ success: false, message: 'Generate scenes before generating audio.' });
    }

    const { sceneId } = req.body || {};
    let provider = isAzureSpeechConfigured() ? 'azure-speech' : 'tts-fallback';
    let voice = isAzureSpeechConfigured()
      ? getAzureVoiceForLanguage(story.language)
      : story.language === 'Kannada'
        ? 'Kannada TTS (kn-IN)'
        : 'Indian English TTS (en-IN)';

    const updatedScenes = [];
    for (let i = 0; i < story.scenes.length; i++) {
      const sc = story.scenes[i];
      const shouldGenerate = !sceneId || String(sc._id) === String(sceneId);

      if (shouldGenerate) {
        const resAudio = await synthesizeSceneAudio({
          text: sc.narration,
          language: story.language,
          storyId: story._id,
          sceneNumber: sc.sceneNumber || i + 1,
        });
        provider = resAudio.provider;
        if (resAudio.voice) voice = resAudio.voice;
        updatedScenes.push({ ...sc, audioUrl: resAudio.audioUrl || sc.audioUrl });
      } else {
        updatedScenes.push(sc);
      }
    }

    const updated = await repo.updateStory(story._id, { scenes: updatedScenes });
    res.json({
      success: true,
      provider,
      voice,
      message:
        provider === 'azure-speech'
          ? 'Azure Speech narration audio generated.'
          : provider === 'tts-fallback'
            ? `Generated ${story.language} narration MP3 audio.`
            : 'Using browser SpeechSynthesis fallback.',
      storageMode: getStorageMode(),
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateScene = async (req, res, next) => {
  try {
    const story = await repo.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }

    const idx = story.scenes.findIndex((s) => String(s._id) === String(req.params.sceneId));
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Scene not found.' });
    }

    const updatedScenes = [...story.scenes];
    updatedScenes[idx] = {
      ...updatedScenes[idx],
      ...req.body,
      _id: updatedScenes[idx]._id,
    };

    const updated = await repo.updateStory(story._id, { scenes: updatedScenes });
    res.json({
      success: true,
      storageMode: getStorageMode(),
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteScene = async (req, res, next) => {
  try {
    const story = await repo.getStoryById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found.' });
    }

    const filtered = story.scenes
      .filter((s) => String(s._id) !== String(req.params.sceneId))
      .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));

    if (filtered.length === story.scenes.length) {
      return res.status(404).json({ success: false, message: 'Scene not found.' });
    }

    const updated = await repo.updateStory(story._id, { scenes: filtered });
    res.json({
      success: true,
      storageMode: getStorageMode(),
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};
