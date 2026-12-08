import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Download,
  Edit3,
  Loader2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { fetchStoryById, generateAudio } from '../services/api';
import { useNarration } from '../hooks/useNarration';
import {
  CANVAS_H,
  CANVAS_W,
  MORAL_DURATION,
  TITLE_DURATION,
  drawAnimatedReelFrame,
  startFolkBackgroundMusic,
} from '../utils/reelAnimator';

function measureAudioDuration(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(0);
    const a = new Audio();
    a.preload = 'metadata';
    a.onloadedmetadata = () => resolve(Number.isFinite(a.duration) ? a.duration : 0);
    a.onerror = () => resolve(0);
    a.src = url;
  });
}

export default function ReelPreviewPage() {
  const { id } = useParams();
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(0);
  const lastSpokenSceneRef = useRef(-2);
  const bgMusicRef = useRef(null);
  const previewAudioCtxRef = useRef(null);

  const [story, setStory] = useState(null);
  const [sceneDurations, setSceneDurations] = useState([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [narrationVolume, setNarrationVolume] = useState(1.0);
  const [musicVolume, setMusicVolume] = useState(0.2);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportMsg, setExportMsg] = useState('');
  const [error, setError] = useState('');

  const narration = useNarration(story?.language || 'English');

  useEffect(() => {
    narration.setVolume(muted ? 0 : narrationVolume);
  }, [muted, narrationVolume]);

  useEffect(() => {
    if (bgMusicRef.current) {
      bgMusicRef.current.setVolume(muted ? 0 : musicVolume);
    }
  }, [muted, musicVolume]);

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
            // Continue with visuals if audio generation fails
          }
        }
        setStory(st);

        // Measure actual MP3 durations so narration stays synchronized with scenes
        const durs = await Promise.all(
          (st.scenes || []).map(async (sc) => {
            const mp3Dur = await measureAudioDuration(sc.audioUrl);
            const baseDur = Number(sc.duration) || 6;
            return mp3Dur > 0 ? Math.max(4, Math.ceil(mp3Dur) + 0.8) : baseDur;
          })
        );
        setSceneDurations(durs);
        setReady(true);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load story.');
      })
      .finally(() => setLoading(false));

    return () => {
      if (bgMusicRef.current) bgMusicRef.current.stop();
      if (previewAudioCtxRef.current) previewAudioCtxRef.current.close().catch(() => {});
    };
  }, [id]);

  const totalDuration = story
    ? TITLE_DURATION +
      (sceneDurations.length
        ? sceneDurations.reduce((s, d) => s + d, 0)
        : (story.scenes || []).reduce((s, sc) => s + (Number(sc.duration) || 6), 0)) +
      MORAL_DURATION
    : 10;

  // Render animated frame & trigger scene narration
  useEffect(() => {
    if (!story || !ready || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const info = drawAnimatedReelFrame(ctx, {
      story,
      elapsed,
      sceneDurations,
      isSpeakingNow: isPlaying && narration.isSpeaking && !muted,
    });

    if (isPlaying && !muted && info.sceneIndex !== lastSpokenSceneRef.current) {
      lastSpokenSceneRef.current = info.sceneIndex;
      if (info.phase === 'scene' && story.scenes[info.sceneIndex]) {
        const sc = story.scenes[info.sceneIndex];
        narration.speak({
          text: sc.narration,
          audioUrl: sc.audioUrl,
          key: `preview-${info.sceneIndex}`,
          lang: story.language,
        });
      }
    }
  }, [elapsed, story, ready, isPlaying, muted, sceneDurations]);

  // 30fps+ animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (bgMusicRef.current) {
        bgMusicRef.current.stop();
        bgMusicRef.current = null;
      }
      return;
    }

    // Start gentle folk background music during live playback
    if (typeof AudioContext !== 'undefined' && !bgMusicRef.current) {
      if (!previewAudioCtxRef.current) {
        previewAudioCtxRef.current = new AudioContext();
      }
      previewAudioCtxRef.current.resume().catch(() => {});
      bgMusicRef.current = startFolkBackgroundMusic(
        previewAudioCtxRef.current,
        previewAudioCtxRef.current.destination,
        muted ? 0 : musicVolume
      );
    }

    lastFrameRef.current = performance.now();
    const tick = (now) => {
      const dt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      setElapsed((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setIsPlaying(false);
          narration.stop();
          return totalDuration;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (bgMusicRef.current) {
        bgMusicRef.current.stop();
        bgMusicRef.current = null;
      }
    };
  }, [isPlaying, totalDuration]);

  const handlePlayPause = () => {
    if (elapsed >= totalDuration) {
      setElapsed(0);
      lastSpokenSceneRef.current = -2;
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      if (narration.isSpeaking && !narration.isPaused) {
        narration.togglePause();
      }
    } else {
      setIsPlaying(true);
      if (narration.isPaused) {
        narration.togglePause();
      }
    }
  };

  const handleRestart = () => {
    narration.stop();
    lastSpokenSceneRef.current = -2;
    setElapsed(0);
    setIsPlaying(true);
  };

  const hasAudioTrack = Boolean(story?.scenes?.some((s) => s.audioUrl));

  const handleDownloadWebM = async () => {
    if (!canvasRef.current || !story) return;
    if (typeof MediaRecorder === 'undefined') {
      setError('MediaRecorder API is not supported in this browser.');
      return;
    }

    setIsPlaying(false);
    narration.stop();
    if (bgMusicRef.current) {
      bgMusicRef.current.stop();
      bgMusicRef.current = null;
    }
    setError('');
    setExportMsg('');
    setIsExporting(true);
    setExportProgress(0);

    let exportMusic = null;
    let audioCtx = null;

    try {
      const canvas = canvasRef.current;
      const videoStream = canvas.captureStream(30);
      let combinedStream = videoStream;

      if (typeof AudioContext !== 'undefined') {
        audioCtx = new AudioContext();
        await audioCtx.resume();
        const dest = audioCtx.createMediaStreamDestination();

        // 1. Add gentle background music to export
        if (!muted && musicVolume > 0) {
          exportMusic = startFolkBackgroundMusic(audioCtx, dest, musicVolume);
        }

        // 2. Schedule every scene's narration MP3 at exact scene offset
        const narGain = audioCtx.createGain();
        narGain.gain.value = muted ? 0 : narrationVolume;
        narGain.connect(dest);

        let offset = TITLE_DURATION;
        for (let i = 0; i < story.scenes.length; i++) {
          const sc = story.scenes[i];
          const dur = sceneDurations[i] || Number(sc.duration) || 6;
          if (sc.audioUrl) {
            try {
              const resp = await fetch(sc.audioUrl);
              const arrBuf = await resp.arrayBuffer();
              const audioBuf = await audioCtx.decodeAudioData(arrBuf);
              const src = audioCtx.createBufferSource();
              src.buffer = audioBuf;
              src.connect(narGain);
              src.start(audioCtx.currentTime + offset);
            } catch {
              // Skip failed scene audio decode
            }
          }
          offset += dur;
        }

        if (dest.stream.getAudioTracks().length > 0) {
          combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...dest.stream.getAudioTracks(),
          ]);
        }
      }

      const preferredTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const mimeType =
        preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || 'video/webm';

      const recorder = new MediaRecorder(combinedStream, { mimeType });
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const donePromise = new Promise((resolve) => {
        recorder.onstop = resolve;
      });

      recorder.start(200);

      const ctx = canvas.getContext('2d');
      const startTime = performance.now();

      await new Promise((resolve) => {
        const renderLoop = () => {
          const t = (performance.now() - startTime) / 1000;
          const inScene = t >= TITLE_DURATION && t < totalDuration - MORAL_DURATION;
          drawAnimatedReelFrame(ctx, {
            story,
            elapsed: Math.min(t, totalDuration),
            sceneDurations,
            isSpeakingNow: inScene,
          });
          setExportProgress(Math.min(100, Math.round((t / totalDuration) * 100)));
          if (t < totalDuration) {
            requestAnimationFrame(renderLoop);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(renderLoop);
      });

      recorder.stop();
      await donePromise;
      if (exportMusic) exportMusic.stop();
      if (audioCtx) audioCtx.close().catch(() => {});

      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeTitle = (story.title || 'kathareel').replace(/[^\w\u0C80-\u0CFF-]+/g, '_');
      a.download = `${safeTitle}-animated-720x1280.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setExportMsg(
        'Downloaded 720×1280 animated WebM reel with synchronized narration & background music!'
      );
    } catch (err) {
      if (exportMusic) exportMusic.stop();
      if (audioCtx) audioCtx.close().catch(() => {});
      setError(`Export failed: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return <div className="folk-card p-12 text-center">Loading Animated Reel Studio...</div>;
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
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      {/* 9:16 Portrait Animated Canvas Preview */}
      <div className="lg:col-span-6 flex flex-col items-center space-y-4">
        <div className="w-full max-w-[360px] aspect-[9/16] rounded-3xl overflow-hidden border-4 border-deep-purple shadow-2xl bg-deep-purple">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full h-full block"
          />
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePlayPause}
            disabled={isExporting}
            className="btn-primary px-6"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? 'Pause' : elapsed >= totalDuration ? 'Replay' : 'Play Reel'}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            disabled={isExporting}
            className="btn-outline"
          >
            <RotateCcw className="w-4 h-4" />
            Restart
          </button>

          <button
            type="button"
            onClick={() => {
              setMuted((m) => {
                if (!m) narration.stop();
                return !m;
              });
            }}
            className="btn-outline"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? 'Muted' : 'Sound On'}
          </button>
        </div>
      </div>

      {/* Audio Mixer & Export Panel */}
      <div className="lg:col-span-6 space-y-5">
        <div className="folk-card p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-deep-purple text-white text-xs font-bold">
              9:16 Animated Reel • 720×1280
            </span>
            <Link to={`/editor/${story._id}`} className="btn-outline text-xs py-1.5 px-3">
              <Edit3 className="w-3.5 h-3.5" />
              Back to Editor
            </Link>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-deep-purple">
            {story.title}
          </h1>

          <p className="text-sm text-folk-brown/85">
            {story.scenes.length} animated scenes • Synced duration: ~{Math.round(totalDuration)}s •{' '}
            <strong>
              {hasAudioTrack
                ? story.language === 'Kannada'
                  ? 'Kannada TTS (kn-IN)'
                  : 'Indian English TTS (en-IN)'
                : narration.selectedVoiceName}
            </strong>
          </p>

          {/* Volume Controls */}
          <div className="p-4 rounded-2xl bg-cream border border-warm-sand space-y-3">
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-bold text-deep-purple flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-saffron" />
                Narration Volume ({Math.round(narrationVolume * 100)}%)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={narrationVolume}
                onChange={(e) => setNarrationVolume(Number(e.target.value))}
                className="w-40 accent-saffron"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-bold text-deep-purple flex items-center gap-1.5">
                <Music className="w-4 h-4 text-deep-purple" />
                Background Music ({Math.round(musicVolume * 100)}%)
              </label>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.02"
                value={musicVolume}
                onChange={(e) => setMusicVolume(Number(e.target.value))}
                className="w-40 accent-deep-purple"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-beige/70 border border-warm-sand text-xs text-folk-brown space-y-1">
            <p className="font-bold text-deep-purple">Animated Story Video Export (.webm)</p>
            <p>
              Combines 30fps procedural cartoon animation, synchronized {story.language} narration,
              subtitles, transitions, and gentle folk background music into one 720×1280 WebM reel.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadWebM}
            disabled={isExporting}
            className="btn-secondary w-full py-3 text-base"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Rendering Animated Reel ({exportProgress}%)...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Download Reel (WebM)
              </>
            )}
          </button>

          {isExporting && (
            <div className="w-full bg-beige rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-saffron h-full transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          )}

          {exportMsg && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{exportMsg}</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
