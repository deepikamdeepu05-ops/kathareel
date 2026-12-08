const mongoose = require('mongoose');

const sceneSchema = new mongoose.Schema(
  {
    sceneNumber: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    narration: {
      type: String,
      required: true,
      trim: true,
    },
    visualPrompt: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: Number,
      default: 8,
      min: 2,
      max: 60,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    audioUrl: {
      type: String,
      default: '',
    },
  },
  { _id: true }
);

const storySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Story title is required'],
      trim: true,
    },
    originalText: {
      type: String,
      required: [true, 'Story text is required'],
      trim: true,
    },
    language: {
      type: String,
      enum: ['Kannada', 'English'],
      default: 'English',
    },
    category: {
      type: String,
      enum: [
        'Moral Story',
        'Animal Story',
        'Traditional Folk Tale',
        'Village Story',
        'Mythology',
        'Fantasy',
        'Adventure',
        'Custom Story',
      ],
      default: 'Traditional Folk Tale',
    },
    duration: {
      type: Number,
      enum: [30, 60, 90],
      default: 60,
    },
    artStyle: {
      type: String,
      enum: ['Indian Folk Art', 'Watercolor', 'Cartoon', 'Storybook'],
      default: 'Indian Folk Art',
    },
    moral: {
      type: String,
      default: '',
      trim: true,
    },
    scenes: {
      type: [sceneSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Story', storySchema);
