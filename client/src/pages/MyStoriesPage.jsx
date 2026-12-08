import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  Eye,
  Play,
  PlusCircle,
  Search,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { deleteStory, fetchStories } from '../services/api';

export default function MyStoriesPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('All');
  const [expandedId, setExpandedId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchStories({ search, language });
      setStories(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [language]);

  const handleDelete = async (story) => {
    if (!window.confirm(`Delete "${story.title}"? This cannot be undone.`)) return;
    try {
      await deleteStory(story._id);
      setStories((prev) => prev.filter((s) => s._id !== story._id));
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-deep-purple">My Stories</h1>
          <p className="text-sm text-folk-brown/80">
            Open, edit, preview scenes, or manage your saved folk tales.
          </p>
        </div>
        <Link to="/create" className="btn-primary">
          <PlusCircle className="w-4 h-4" />
          New Folk Tale
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex gap-2 flex-1 max-w-md"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-folk-brown/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved stories..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-warm-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron/40"
            />
          </div>
          <button type="submit" className="btn-outline">
            Filter
          </button>
        </form>

        <div className="flex items-center gap-2">
          {['All', 'Kannada', 'English'].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                language === lang
                  ? 'bg-deep-purple text-white'
                  : 'bg-beige text-folk-brown hover:bg-warm-sand/60'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Stories List */}
      {loading ? (
        <div className="folk-card p-10 text-center text-folk-brown/75">Loading saved stories...</div>
      ) : stories.length === 0 ? (
        <div className="folk-card p-10 text-center space-y-3">
          <p className="text-folk-brown/80">No saved stories found.</p>
          <Link to="/create" className="btn-primary">
            Create Your First Reel
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {stories.map((story) => {
            const isExpanded = expandedId === story._id;
            return (
              <div key={story._id} className="folk-card p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-24 rounded-xl overflow-hidden bg-beige border border-warm-sand shrink-0">
                      {story.scenes?.[0]?.imageUrl ? (
                        <img
                          src={story.scenes[0].imageUrl}
                          alt={story.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-folk-brown/60">
                          No art
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="px-2.5 py-0.5 rounded-full bg-deep-purple text-white">
                          {story.language}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-beige text-folk-brown">
                          {story.category}
                        </span>
                        <span className="text-folk-brown/70">
                          {story.scenes?.length || 0} scenes • {story.duration}s
                        </span>
                      </div>
                      <h2 className="font-display text-xl font-bold text-deep-purple">
                        {story.title}
                      </h2>
                      <p className="text-xs text-folk-brown/80 line-clamp-2 max-w-2xl">
                        {story.originalText}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : story._id)}
                      className="btn-outline text-xs py-2 px-3"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Scenes
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <Link to={`/editor/${story._id}`} className="btn-secondary text-xs py-2 px-3.5">
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </Link>
                    <Link to={`/preview/${story._id}`} className="btn-primary text-xs py-2 px-3.5">
                      <Play className="w-3.5 h-3.5" />
                      Preview Reel
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(story)}
                      className="p-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50"
                      title="Delete story"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isExpanded && story.scenes?.length > 0 && (
                  <div className="pt-3 border-t border-warm-sand grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {story.scenes.map((sc, idx) => (
                      <div
                        key={sc._id || idx}
                        className="p-3 rounded-xl bg-cream border border-warm-sand/80 flex gap-3 items-start"
                      >
                        {sc.imageUrl && (
                          <img
                            src={sc.imageUrl}
                            alt={sc.title}
                            className="w-14 h-18 rounded-lg object-cover shrink-0"
                          />
                        )}
                        <div className="space-y-1 min-w-0">
                          <p className="text-xs font-bold text-deep-purple truncate">
                            {idx + 1}. {sc.title}
                          </p>
                          <p className="text-[11px] text-folk-brown/85 line-clamp-3">
                            {sc.narration}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
