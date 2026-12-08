import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Film,
  Layers,
  PlusCircle,
  Search,
  Play,
  Edit3,
  Sparkles,
} from 'lucide-react';
import { fetchStories } from '../services/api';

export default function DashboardPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState('json-fallback');
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');

  const loadStories = async () => {
    setLoading(true);
    try {
      const res = await fetchStories({ search, language: languageFilter });
      setStories(res.data || []);
      setStorageMode(res.storageMode || 'json-fallback');
    } catch (err) {
      console.error('Failed to load stories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, [languageFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadStories();
  };

  const totalStories = stories.length;
  const totalScenes = stories.reduce((sum, st) => sum + (st.scenes?.length || 0), 0);
  const kannadaCount = stories.filter((s) => s.language === 'Kannada').length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-deep-purple to-royal-plum text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-marigold">
            <Sparkles className="w-3.5 h-3.5" />
            Storyteller Workspace • {storageMode === 'mongodb' ? 'MongoDB' : 'Local JSON Storage'}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Welcome back to KathaReel
          </h1>
          <p className="text-sm sm:text-base text-purple-100 max-w-xl">
            Manage your Kannada and English folk tales, refine illustrated scenes, and export
            vertical reels for young listeners.
          </p>
        </div>
        <Link to="/create" className="btn-primary shrink-0 px-6 py-3">
          <PlusCircle className="w-5 h-5" />
          Create New Reel
        </Link>
      </div>

      {/* Real Saved Stats */}
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="folk-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-saffron/15 text-saffron flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-folk-brown/70">
              Stories Created
            </p>
            <p className="font-display text-3xl font-bold text-deep-purple">{totalStories}</p>
          </div>
        </div>

        <div className="folk-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-deep-purple/10 text-deep-purple flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-folk-brown/70">
              Scenes Generated
            </p>
            <p className="font-display text-3xl font-bold text-deep-purple">{totalScenes}</p>
          </div>
        </div>

        <div className="folk-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-marigold/20 text-folk-brown flex items-center justify-center">
            <Film className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-folk-brown/70">
              Kannada Folk Tales
            </p>
            <p className="font-display text-3xl font-bold text-deep-purple">{kannadaCount}</p>
          </div>
        </div>
      </div>

      {/* Search & Language Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-folk-brown/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search folk tales by title or text..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-warm-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron/40"
            />
          </div>
          <button type="submit" className="btn-outline px-4">
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          {['All', 'Kannada', 'English'].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguageFilter(lang)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                languageFilter === lang
                  ? 'bg-deep-purple text-white shadow-sm'
                  : 'bg-beige text-folk-brown hover:bg-warm-sand/60'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Recent & Sample Stories */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-deep-purple">
            Recent &amp; Sample Folk Tales
          </h2>
          <Link to="/stories" className="text-sm font-semibold text-saffron hover:underline">
            View All Stories →
          </Link>
        </div>

        {loading ? (
          <div className="folk-card p-10 text-center text-folk-brown/70">Loading stories...</div>
        ) : stories.length === 0 ? (
          <div className="folk-card p-10 text-center space-y-3">
            <p className="text-folk-brown/80">No stories match your current filter.</p>
            <Link to="/create" className="btn-primary">
              Create Your First Story
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((story) => (
              <div key={story._id} className="folk-card overflow-hidden flex flex-col">
                <div className="h-44 bg-beige relative overflow-hidden">
                  {story.scenes?.[0]?.imageUrl ? (
                    <img
                      src={story.scenes[0].imageUrl}
                      alt={story.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-folk-brown/50 text-sm">
                      No illustration yet
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-deep-purple/90 text-white">
                    {story.language}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-cream/95 text-folk-brown border border-warm-sand">
                    {story.scenes?.length || 0} scenes • {story.duration}s
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-saffron">{story.category}</p>
                    <h3 className="font-display text-lg font-bold text-deep-purple line-clamp-2">
                      {story.title}
                    </h3>
                    <p className="text-xs text-folk-brown/80 line-clamp-2">{story.originalText}</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-warm-sand/60">
                    <Link to={`/editor/${story._id}`} className="btn-outline flex-1 text-xs py-2">
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Scenes
                    </Link>
                    <Link to={`/preview/${story._id}`} className="btn-primary flex-1 text-xs py-2">
                      <Play className="w-3.5 h-3.5" />
                      Preview Reel
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
