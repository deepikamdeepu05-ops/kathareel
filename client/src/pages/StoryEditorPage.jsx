import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Film,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Volume2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  fetchStoryById,
  generateAudio,
  generateImages,
  updateStory,
} from '../services/api';
import { useNarration } from '../hooks/useNarration';

export default function StoryEditorPage() {
  const { id } = useParams();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenSceneId, setRegenSceneId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const narration = useNarration(story?.language || 'English');

  useEffect(() => {
    setLoading(true);
    fetchStoryById(id)
      .then(async (res) => {
        let st = res.data;
        if (st?.scenes?.some((sc) => !sc.audioUrl && sc.narration)) {
          try {
            const audioRes = await generateAudio(id);
            st = audioRes.data;
          } catch {
            // Continue with existing story if audio generation fails
          }
        }
        setStory(st);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load story.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSceneChange = (index, field, value) => {
    setStory((prev) => {
      const nextScenes = [...prev.scenes];
      nextScenes[index] = { ...nextScenes[index], [field]: value };
      return { ...prev, scenes: nextScenes };
    });
  };

  const handleMoveScene = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= story.scenes.length) return;
    setStory((prev) => {
      const next = [...prev.scenes];
      [next[index], next[target]] = [next[target], next[index]];
      return {
        ...prev,
        scenes: next.map((s, i) => ({ ...s, sceneNumber: i + 1 })),
      };
    });
  };

  const handleDeleteScene = (index) => {
    if (story.scenes.length <= 1) {
      setError('A story must have at least one scene.');
      return;
    }
    setStory((prev) => ({
      ...prev,
      scenes: prev.scenes
        .filter((_, i) => i !== index)
        .map((s, i) => ({ ...s, sceneNumber: i + 1 })),
    }));
  };

  const handleAddScene = () => {
    const nextNum = (story.scenes?.length || 0) + 1;
    const newScene = {
      sceneNumber: nextNum,
      title: `Scene ${nextNum}`,
      narration:
        story.language === 'Kannada'
          ? 'ಹೊಸ ದೃಶ್ಯದ ನಿರೂಪಣೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ.'
          : 'Write the narration for this new scene here.',
      visualPrompt: `${story.artStyle} illustration for scene ${nextNum} of ${story.title}`,
      subtitle:
        story.language === 'Kannada' ? 'ಹೊಸ ದೃಶ್ಯ' : 'New story scene',
      duration: 8,
      imageUrl: story.scenes?.[0]?.imageUrl || '',
      audioUrl: '',
    };
    setStory((prev) => ({
      ...prev,
      scenes: [...prev.scenes, newScene],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      await updateStory(id, {
        title: story.title,
        moral: story.moral,
        scenes: story.scenes,
      });
      const audioRes = await generateAudio(id);
      setStory(audioRes.data);
      setStatusMsg('All changes and narration audio saved successfully!');
      setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateImage = async (scene) => {
    if (!scene._id) {
      setError('Please save changes first before regenerating an illustration for a newly added scene.');
      return;
    }
    setRegenSceneId(scene._id);
    setError('');
    try {
      // Save any prompt/narration edits first
      await updateStory(id, { scenes: story.scenes });
      const res = await generateImages(id, {
        sceneId: scene._id,
        variation: Math.floor(Math.random() * 10) + 1,
      });
      setStory(res.data);
      setStatusMsg(`Illustration regenerated for Scene ${scene.sceneNumber}.`);
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to regenerate illustration.');
    } finally {
      setRegenSceneId(null);
    }
  };

  if (loading) {
    return <div className="folk-card p-12 text-center text-folk-brown">Loading Story Editor...</div>;
  }

  if (!story) {
    return (
      <div className="folk-card p-10 text-center space-y-3">
        <p className="text-red-700 font-semibold">{error || 'Story not found.'}</p>
        <Link to="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="folk-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="px-2.5 py-0.5 rounded-full bg-deep-purple text-white">
              {story.language}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-beige text-folk-brown">
              {story.artStyle}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron">
              {story.scenes.length} Scenes
            </span>
          </div>
          <input
            type="text"
            value={story.title}
            onChange={(e) => setStory({ ...story, title: e.target.value })}
            className="font-display text-2xl sm:text-3xl font-bold text-deep-purple bg-transparent border-b border-transparent hover:border-warm-sand focus:border-saffron focus:outline-none w-full"
          />
          <p className="text-xs text-folk-brown/80 flex items-center gap-1.5 pt-1">
            <Volume2 className="w-3.5 h-3.5 text-saffron" />
            Narration Voice:{' '}
            <strong>
              {story.scenes.some((s) => s.audioUrl)
                ? story.language === 'Kannada'
                  ? 'Kannada TTS (kn-IN)'
                  : 'Indian English TTS (en-IN)'
                : narration.selectedVoiceName}
            </strong>{' '}
            •{' '}
            <span>
              {story.scenes.some((s) => s.audioUrl)
                ? 'Generated MP3 Narration Ready'
                : 'Browser SpeechSynthesis Fallback'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button type="button" onClick={handleAddScene} className="btn-outline text-sm">
            <Plus className="w-4 h-4" />
            Add Scene
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-secondary text-sm"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
          <Link to={`/preview/${story._id}`} className="btn-primary text-sm">
            <Film className="w-4 h-4" />
            Preview &amp; Export Reel
          </Link>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Scene Cards */}
      <div className="space-y-5">
        {story.scenes.map((scene, index) => {
          const isThisPlaying = narration.isSpeaking && narration.activeKey === `scene-${index}`;

          return (
            <div
              key={scene._id || `temp-${index}`}
              className="folk-card p-5 grid md:grid-cols-12 gap-5 items-start"
            >
              {/* Illustration Column */}
              <div className="md:col-span-4 lg:col-span-3 space-y-2.5">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-beige border border-warm-sand relative">
                  {scene.imageUrl ? (
                    <img
                      src={scene.imageUrl}
                      alt={scene.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-folk-brown/60">
                      No image
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-deep-purple/90 text-white text-xs font-bold">
                    Scene {index + 1}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleRegenerateImage(scene)}
                  disabled={regenSceneId === scene._id}
                  className="btn-outline w-full text-xs py-2"
                >
                  {regenSceneId === scene._id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  Regenerate Illustration
                </button>
              </div>

              {/* Fields Column */}
              <div className="md:col-span-8 lg:col-span-9 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={scene.title}
                    onChange={(e) => handleSceneChange(index, 'title', e.target.value)}
                    className="font-display text-xl font-bold text-deep-purple bg-cream/50 px-3 py-1.5 rounded-lg border border-warm-sand focus:outline-none focus:ring-2 focus:ring-saffron/40 flex-1 min-w-[200px]"
                  />

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMoveScene(index, -1)}
                      disabled={index === 0}
                      title="Move up"
                      className="p-2 rounded-lg border border-warm-sand hover:bg-beige disabled:opacity-40"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveScene(index, 1)}
                      disabled={index === story.scenes.length - 1}
                      title="Move down"
                      className="p-2 rounded-lg border border-warm-sand hover:bg-beige disabled:opacity-40"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteScene(index)}
                      title="Delete scene"
                      className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/75">
                    Narration Text
                  </label>
                  <textarea
                    rows={3}
                    value={scene.narration}
                    onChange={(e) => handleSceneChange(index, 'narration', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-warm-sand bg-cream/40 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron/40"
                  />
                </div>

                <div className="grid sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-9 space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/75">
                      Reel Subtitle
                    </label>
                    <input
                      type="text"
                      value={scene.subtitle}
                      onChange={(e) => handleSceneChange(index, 'subtitle', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-warm-sand bg-cream/40 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron/40"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/75">
                      Duration (sec)
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={30}
                      value={scene.duration}
                      onChange={(e) =>
                        handleSceneChange(index, 'duration', Number(e.target.value) || 6)
                      }
                      className="w-full px-3 py-2 rounded-xl border border-warm-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron/40"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (isThisPlaying) {
                        narration.togglePause();
                      } else {
                        narration.speak({
                          text: scene.narration,
                          audioUrl: scene.audioUrl,
                          key: `scene-${index}`,
                          lang: story.language,
                        });
                      }
                    }}
                    className="btn-primary text-xs py-2 px-4"
                  >
                    {isThisPlaying && !narration.isPaused ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        Pause Narration
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        {isThisPlaying && narration.isPaused ? 'Resume Narration' : 'Play Narration'}
                      </>
                    )}
                  </button>

                  {isThisPlaying && (
                    <button
                      type="button"
                      onClick={narration.stop}
                      className="text-xs font-semibold text-red-700 hover:underline"
                    >
                      Stop Audio
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Story Moral */}
      <div className="folk-card p-5 space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wide text-folk-brown/80">
          Closing Moral / Message
        </label>
        <input
          type="text"
          value={story.moral || ''}
          onChange={(e) => setStory({ ...story, moral: e.target.value })}
          placeholder="Enter the moral shown at the end of the reel..."
          className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-cream/40 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron/40"
        />
      </div>
    </div>
  );
}
