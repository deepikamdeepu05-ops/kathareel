const express = require('express');
const router = express.Router();
const storyController = require('../controllers/storyController');

router.get('/health', storyController.getHealth);

router.post('/stories', storyController.createStory);
router.get('/stories', storyController.getStories);
router.get('/stories/:id', storyController.getStoryById);
router.put('/stories/:id', storyController.updateStory);
router.delete('/stories/:id', storyController.deleteStory);

router.post('/stories/:id/generate-scenes', storyController.generateScenes);
router.post('/stories/:id/generate-images', storyController.generateImages);
router.post('/stories/:id/generate-audio', storyController.generateAudio);

router.put('/stories/:id/scenes/:sceneId', storyController.updateScene);
router.delete('/stories/:id/scenes/:sceneId', storyController.deleteScene);

module.exports = router;
