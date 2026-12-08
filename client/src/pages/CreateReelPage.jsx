import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Trash2, BookOpen, Loader2, AlertCircle } from 'lucide-react';
import {
  createStory,
  generateScenes,
  generateImages,
  generateAudio,
} from '../services/api';

const SAMPLE_KANNADA = {
  title: 'ಬುದ್ಧಿವಂತ ಕಾಗೆ ಮತ್ತು ಹೂಜಿ',
  language: 'Kannada',
  category: 'Moral Story',
  duration: 60,
  artStyle: 'Indian Folk Art',
  originalText:
    'ಬೇಸಿಗೆಯ ಬಿಸಿಲಿನಲ್ಲಿ ಒಂದು ಕಾಗೆಗೆ ತುಂಬಾ ಬಾಯಾರಿಕೆಯಾಗಿತ್ತು. ಅದು ನೀರನ್ನು ಹುಡುಕುತ್ತಾ ಹಳ್ಳಿಯ ತೋಟದಲ್ಲಿ ಒಂದು ಹೂಜಿಯನ್ನು ಕಂಡಿತು. ಹೂಜಿಯ ತಳದಲ್ಲಿ ಸ್ವಲ್ಪವೇ ನೀರು ಇದ್ದುದರಿಂದ ಕಾಗೆಯ ಕೊಕ್ಕು ನೀರಿಗೆ ತಲುಪಲಿಲ್ಲ. ಕಾಗೆ ನಿರಾಶೆಗೊಳ್ಳದೆ ಸುತ್ತಮುತ್ತ ಬಿದ್ದಿದ್ದ ಸಣ್ಣ ಕಲ್ಲುಗಳನ್ನು ಕೊಕ್ಕಿನಿಂದ ತಂದು ಒಂದೊಂದಾಗಿ ಹೂಜಿಗೆ ಹಾಕಿತು. ನೀರು ನಿಧಾನವಾಗಿ ಮೇಲಕ್ಕೆ ಬಂತು, ಕಾಗೆ ಸಂತೋಷದಿಂದ ನೀರು ಕುಡಿದು ಹಾರಿಹೋಯಿತು.',
};

const SAMPLE_ENGLISH = {
  title: 'The Banyan Tree and the Little Sparrow',
  language: 'English',
  category: 'Village Story',
  duration: 60,
  artStyle: 'Storybook',
  originalText:
    'At the edge of a quiet Karnataka village stood a grand banyan tree whose branches sheltered birds and travelers alike. One dry summer, a little sparrow noticed the village pond drying up and carried drops of river water in her tiny beak to the tree roots. Seeing her kindness, the villagers followed her example and dug a small channel from the stream. Soon the pond filled again, the banyan bloomed with fresh green leaves, and the whole village celebrated together.',
};

const CATEGORIES = [
  'Traditional Folk Tale',
  'Mythology',
  'Moral Story',
  'Village Story',
  'Animal Story',
  'Fantasy',
  'Adventure',
  'Custom Story',
];

const ART_STYLES = ['Indian Folk Art', 'Watercolor', 'Cartoon', 'Storybook'];

export default function CreateReelPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [language, setLanguage] = useState('Kannada');
  const [category, setCategory] = useState('Traditional Folk Tale');
  const [duration, setDuration] = useState(60);
  const [artStyle, setArtStyle] = useState('Indian Folk Art');

  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressStep, setProgressStep] = useState('');

  const loadSample = (sample) => {
    setTitle(sample.title);
    setOriginalText(sample.originalText);
    setLanguage(sample.language);
    setCategory(sample.category);
    setDuration(sample.duration);
    setArtStyle(sample.artStyle);
    setError('');
  };

  const handleClear = () => {
    setTitle('');
    setOriginalText('');
    setLanguage('Kannada');
    setCategory('Traditional Folk Tale');
    setDuration(60);
    setArtStyle('Indian Folk Art');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a story title.');
      return;
    }
    if (originalText.trim().length < 20) {
      setError('Please enter at least 20 characters for the story text.');
      return;
    }

    setIsGenerating(true);
    try {
      setProgressStep('Saving your folk tale...');
      const created = await createStory({
        title: title.trim(),
        originalText: originalText.trim(),
        language,
        category,
        duration: Number(duration),
        artStyle,
      });

      const storyId = created.data._id;

      setProgressStep('Analyzing story & generating scenes...');
      await generateScenes(storyId);

      setProgressStep('Creating scene illustrations...');
      await generateImages(storyId);

      setProgressStep('Preparing voice narration...');
      await generateAudio(storyId);

      navigate(`/editor/${storyId}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Something went wrong while generating your reel.'
      );
    } finally {
      setIsGenerating(false);
      setProgressStep('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-deep-purple">
          Create a Folk-Tale Reel
        </h1>
        <p className="text-folk-brown/80">
          Enter a Kannada or English folk tale below, or load a sample story to test right away.
        </p>
      </div>

      {/* Quick Sample & Clear Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => loadSample(SAMPLE_KANNADA)}
          disabled={isGenerating}
          className="btn-outline text-sm"
        >
          <BookOpen className="w-4 h-4 text-saffron" />
          Sample Kannada Story
        </button>
        <button
          type="button"
          onClick={() => loadSample(SAMPLE_ENGLISH)}
          disabled={isGenerating}
          className="btn-outline text-sm"
        >
          <BookOpen className="w-4 h-4 text-deep-purple" />
          Sample English Story
        </button>
        <button
          type="button"
          onClick={handleClear}
          disabled={isGenerating}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-folk-brown/75 hover:bg-beige transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Clear Form
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="folk-card p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-bold text-deep-purple">Story Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., ಪುಣ್ಯಕೋಟಿ ಹಸು or The Clever Rabbit"
            className="w-full px-4 py-3 rounded-xl border border-warm-sand bg-cream/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-saffron/40"
            disabled={isGenerating}
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/80">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isGenerating}
              className="w-full px-3.5 py-2.5 rounded-xl border border-warm-sand bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-saffron/40"
            >
              <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
              <option value="English">English</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/80">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isGenerating}
              className="w-full px-3.5 py-2.5 rounded-xl border border-warm-sand bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-saffron/40"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/80">
              Target Duration
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              disabled={isGenerating}
              className="w-full px-3.5 py-2.5 rounded-xl border border-warm-sand bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-saffron/40"
            >
              <option value={30}>30 seconds (5 scenes)</option>
              <option value={60}>60 seconds (6 scenes)</option>
              <option value={90}>90 seconds (8 scenes)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/80">
              Illustration Style
            </label>
            <select
              value={artStyle}
              onChange={(e) => setArtStyle(e.target.value)}
              disabled={isGenerating}
              className="w-full px-3.5 py-2.5 rounded-xl border border-warm-sand bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-saffron/40"
            >
              {ART_STYLES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-bold text-deep-purple">Story Text *</label>
            <span className="text-xs text-folk-brown/70">{originalText.length} characters</span>
          </div>
          <textarea
            rows={7}
            value={originalText}
            onChange={(e) => setOriginalText(e.target.value)}
            placeholder="Write or paste your Kannada or English folk tale here..."
            disabled={isGenerating}
            className="w-full px-4 py-3 rounded-xl border border-warm-sand bg-cream/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-saffron/40 leading-relaxed"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="text-xs text-folk-brown/75">
            {isGenerating ? (
              <span className="inline-flex items-center gap-2 font-semibold text-deep-purple">
                <Loader2 className="w-4 h-4 animate-spin text-saffron" />
                {progressStep}
              </span>
            ) : (
              'Generates scenes, folk-art illustrations, subtitles, and voice narration.'
            )}
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="btn-primary w-full sm:w-auto px-7 py-3 text-base"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate My Reel
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
