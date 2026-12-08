import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  Mic,
  Film,
  ArrowRight,
  Play,
  Edit3,
  Palette,
} from 'lucide-react';
import FolkHeroIllustration from '../components/FolkHeroIllustration';
import { fetchStories } from '../services/api';

export default function LandingPage() {
  const [sampleStory, setSampleStory] = useState(null);

  useEffect(() => {
    fetchStories()
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setSampleStory(res.data[0]);
        }
      })
      .catch(() => {});
  }, []);

  const steps = [
    {
      num: '01',
      title: 'Share Your Folk Tale',
      desc: 'Enter any Kannada or English folk tale, choose a duration (30s, 60s, or 90s) and an art style.',
      icon: BookOpen,
    },
    {
      num: '02',
      title: 'AI Storyboard & Art',
      desc: 'KathaReel splits your story into 5–8 meaningful scenes with child-friendly folk-art illustrations and narration.',
      icon: Palette,
    },
    {
      num: '03',
      title: 'Narrate & Export Reel',
      desc: 'Refine scenes in the Story Editor, listen with Kannada/English voice narration, and export a 9:16 vertical WebM reel.',
      icon: Film,
    },
  ];

  const features = [
    {
      title: 'Kannada & English AI Processing',
      desc: 'Powered by Azure OpenAI with a built-in local story-processing fallback that preserves cultural context.',
      icon: Sparkles,
    },
    {
      title: 'Voice Narration',
      desc: 'Uses Microsoft Azure AI Speech when configured, or real browser SpeechSynthesis in Kannada and English.',
      icon: Mic,
    },
    {
      title: 'Illustrated Storyboard',
      desc: 'Every scene receives a unique Indian Folk Art, Watercolor, Cartoon, or Storybook illustration.',
      icon: Palette,
    },
    {
      title: '9:16 Vertical Reel Export',
      desc: 'Preview with title card, subtitles, transitions, and moral screen — then download a 720×1280 WebM video.',
      icon: Film,
    },
  ];

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-2 gap-10 items-center bg-gradient-to-br from-beige via-cream to-amber-50 border border-warm-sand rounded-3xl p-6 sm:p-10 shadow-sm">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-deep-purple/10 text-deep-purple text-xs font-bold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-saffron" />
            KathaReel • Kannada &amp; English Folk-Tale Studio
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-deep-purple leading-tight">
            Every Folk Tale Deserves to Be Told.
          </h1>

          <p className="text-base sm:text-lg text-folk-brown/90 leading-relaxed">
            Transform timeless Kannada and English folk tales into illustrated audio stories and
            9:16 vertical reels for children, parents, teachers, and storytellers.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/create" className="btn-primary text-base px-6 py-3">
              Create Your First Reel
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/dashboard" className="btn-outline text-base px-5 py-3">
              Open Dashboard
            </Link>
          </div>
        </div>

        <div>
          <FolkHeroIllustration />
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="font-display text-3xl font-bold text-deep-purple">How It Works</h2>
          <p className="text-folk-brown/80">
            From a cherished bedtime story to a shareable vertical reel in three simple steps.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map(({ num, title, desc, icon: Icon }) => (
            <div key={num} className="folk-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl font-bold text-saffron/80">{num}</span>
                <div className="w-10 h-10 rounded-xl bg-beige text-deep-purple flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <h3 className="font-display text-xl font-bold text-deep-purple">{title}</h3>
              <p className="text-sm text-folk-brown/85 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="font-display text-3xl font-bold text-deep-purple">
            Built for Cultural Storytelling
          </h2>
          <p className="text-folk-brown/80">
            Designed with Microsoft Azure AI services and resilient local fallbacks.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ title, desc, icon: Icon }) => (
            <div key={title} className="folk-card p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-deep-purple text-marigold flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-deep-purple">{title}</h3>
              <p className="text-sm text-folk-brown/80 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Story Preview */}
      {sampleStory && (
        <section className="bg-beige/70 border border-warm-sand rounded-3xl p-6 sm:p-8">
          <div className="grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4">
              {sampleStory.scenes?.[0]?.imageUrl ? (
                <img
                  src={sampleStory.scenes[0].imageUrl}
                  alt={sampleStory.title}
                  className="w-full max-w-[240px] mx-auto rounded-2xl border-2 border-deep-purple/20 shadow-md"
                />
              ) : (
                <div className="w-full h-64 rounded-2xl bg-warm-sand/50 flex items-center justify-center text-folk-brown">
                  No preview image
                </div>
              )}
            </div>
            <div className="md:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron/15 text-saffron text-xs font-bold">
                Sample Story Preview • {sampleStory.language}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-deep-purple">
                {sampleStory.title}
              </h2>
              <p className="text-folk-brown/90 text-sm sm:text-base line-clamp-3">
                {sampleStory.originalText}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link to={`/preview/${sampleStory._id}`} className="btn-primary">
                  <Play className="w-4 h-4" />
                  Watch Reel Preview
                </Link>
                <Link to={`/editor/${sampleStory._id}`} className="btn-secondary">
                  <Edit3 className="w-4 h-4" />
                  Open in Story Editor
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
