import {
  ChevronDown,
  Compass,
  FolderHeart,
  Heart,
  Home,
  ListMusic,
  ListPlus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Repeat,
  Search,
  Settings,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserRound,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { TryAppArtwork } from '@/components/TryAppArtwork';
import { WaveformBars } from '@/components/WaveformBars';
import {
  DEMO_ARTISTS,
  DEMO_TRACKS,
  EQ_PRESETS,
  EXPLORE_MOODS,
  filterDemoTracks,
  formatPlaybackTime,
  INITIAL_PLAYLISTS,
  type DemoArtist,
  type DemoLanguage,
  type DemoPlaylist,
  type DemoThemeMode,
  type DemoTrack,
  type EqPresetId,
} from '@/data/demoCatalog';
import { SynthAudioEngine } from '@/utils/synthAudioEngine';

type AppTab = 'home' | 'explore' | 'artists' | 'videos' | 'library';
type NowPlayingTab = 'art' | 'lyrics' | 'queue';
type VideoCategory = 'All' | 'Recommended' | 'Official' | 'From Artists' | 'Trending';

const LANGUAGES: DemoLanguage[] = ['All', 'Tamil', 'English', 'Hindi', 'Malayalam'];

export function TryAppSection() {
  const [listenerName, setListenerName] = useState('Niranjan');
  const [language, setLanguage] = useState<DemoLanguage>('All');
  const [themeMode, setThemeMode] = useState<DemoThemeMode>('light');
  const [wideMode, setWideMode] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<DemoArtist | null>(null);
  const [videoCategory, setVideoCategory] = useState<VideoCategory>('All');
  const [audioOnlyVideo, setAudioOnlyVideo] = useState(false);

  const [currentTrack, setCurrentTrack] = useState<DemoTrack>(DEMO_TRACKS[0]);
  const [queue, setQueue] = useState<DemoTrack[]>(DEMO_TRACKS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [volume, setVolume] = useState(0.78);
  const [eqPreset, setEqPreset] = useState<EqPresetId>('balanced');
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatOn, setRepeatOn] = useState(false);

  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [nowPlayingTab, setNowPlayingTab] = useState<NowPlayingTab>('art');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [liquidGlassEnabled, setLiquidGlassEnabled] = useState(true);

  const [favorites, setFavorites] = useState<string[]>(['sunlit-madras', 'glass-horizon']);
  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>(['sunlit-madras', 'rainy-yuvan']);
  const [playlists, setPlaylists] = useState<DemoPlaylist[]>(INITIAL_PLAYLISTS);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [tracksPlayedCount, setTracksPlayedCount] = useState(1);
  const [feedSeed, setFeedSeed] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const engineRef = useRef<SynthAudioEngine | null>(null);
  const handleNextRef = useRef<() => void>(() => {});

  useEffect(() => {
    const engine = new SynthAudioEngine({
      onTimeUpdate: (sec) => setCurrentTimeSec(sec),
      onEnded: () => handleNextRef.current(),
    });
    engine.loadTrack(DEMO_TRACKS[0], false);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    engineRef.current?.setEqPreset(eqPreset);
  }, [eqPreset]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  }

  function playTrack(track: DemoTrack, newQueue?: DemoTrack[]) {
    if (newQueue) {
      setQueue(newQueue);
    } else if (!queue.some((t) => t.id === track.id)) {
      setQueue((prev) => [track, ...prev]);
    }
    setCurrentTrack(track);
    setIsPlaying(true);
    setCurrentTimeSec(0);
    setTracksPlayedCount((c) => c + 1);
    setRecentlyPlayed((prev) => [track.id, ...prev.filter((id) => id !== track.id)].slice(0, 8));
    engineRef.current?.loadTrack(track, true);
  }

  function togglePlayPause() {
    if (!engineRef.current) return;
    if (isPlaying) {
      engineRef.current.pause();
      setIsPlaying(false);
    } else {
      engineRef.current.play();
      setIsPlaying(true);
    }
  }

  function handleNext() {
    if (repeatOn) {
      engineRef.current?.seek(0);
      engineRef.current?.play();
      setIsPlaying(true);
      return;
    }
    if (queue.length === 0) return;
    if (shuffleOn && queue.length > 1) {
      const others = queue.filter((t) => t.id !== currentTrack.id);
      const next = others[Math.floor(Math.random() * others.length)] ?? queue[0];
      playTrack(next);
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const next = queue[(idx + 1) % queue.length] ?? queue[0];
    playTrack(next);
  }

  handleNextRef.current = handleNext;

  function handlePrev() {
    if (currentTimeSec > 4) {
      engineRef.current?.seek(0);
      return;
    }
    if (queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length] ?? queue[0];
    playTrack(prev);
  }

  function handleSeek(sec: number) {
    setCurrentTimeSec(sec);
    engineRef.current?.seek(sec);
  }

  function toggleFavorite(trackId: string) {
    setFavorites((prev) => {
      const exists = prev.includes(trackId);
      showToast(exists ? 'Removed from Favourites' : 'Saved to Favourites');
      return exists ? prev.filter((id) => id !== trackId) : [trackId, ...prev];
    });
  }

  function addToQueue(track: DemoTrack) {
    setQueue((prev) => (prev.some((t) => t.id === track.id) ? prev : [...prev, track]));
    showToast(`Added "${track.title}" to queue`);
  }

  function removeFromQueue(trackId: string) {
    setQueue((prev) => prev.filter((t) => t.id !== trackId));
  }

  function createPlaylist(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed) return;
    const created: DemoPlaylist = {
      id: `pl-${Date.now()}`,
      name: trimmed,
      subtitle: `Curated by ${listenerName || 'You'}`,
      trackIds: [currentTrack.id],
    };
    setPlaylists((prev) => [created, ...prev]);
    setNewPlaylistName('');
    showToast(`Created playlist "${trimmed}"`);
  }

  function addTrackToFirstPlaylist(trackId: string) {
    setPlaylists((prev) => {
      if (prev.length === 0) return prev;
      const first = prev[0];
      if (first.trackIds.includes(trackId)) {
        showToast(`Already in "${first.name}"`);
        return prev;
      }
      showToast(`Added to "${first.name}"`);
      return [{ ...first, trackIds: [...first.trackIds, trackId] }, ...prev.slice(1)];
    });
  }

  const filteredTracks = useMemo(() => {
    const base = filterDemoTracks(DEMO_TRACKS, searchQuery, language, selectedMood);
    if (feedSeed === 0) return base;
    const offset = feedSeed % Math.max(1, base.length);
    return [...base.slice(offset), ...base.slice(0, offset)];
  }, [searchQuery, language, selectedMood, feedSeed]);

  const filteredArtists = useMemo(
    () =>
      DEMO_ARTISTS.filter((a) => {
        if (language !== 'All' && a.language !== language) return false;
        if (!searchQuery.trim()) return true;
        return a.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      }),
    [language, searchQuery],
  );

  const videoTracks = useMemo(
    () =>
      DEMO_TRACKS.filter((t) => {
        if (!t.hasVideo) return false;
        if (language !== 'All' && t.language !== language) return false;
        if (videoCategory !== 'All' && t.videoCategory !== videoCategory) return false;
        return true;
      }),
    [language, videoCategory],
  );

  const heroRecommendation = filteredTracks[0] ?? DEMO_TRACKS[0];
  const progressPct =
    currentTrack.durationSec > 0
      ? Math.min(100, (currentTimeSec / currentTrack.durationSec) * 100)
      : 0;

  const activeLyricIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < currentTrack.lyrics.length; i += 1) {
      if (currentTimeSec >= currentTrack.lyrics[i].timeSec) idx = i;
    }
    return idx;
  }, [currentTrack, currentTimeSec]);

  // Theme classes inside the live app viewport
  const isDark = themeMode !== 'light';
  const appBgClass =
    themeMode === 'amoled'
      ? 'bg-black text-white'
      : themeMode === 'dark'
        ? 'bg-gradient-to-b from-[#17151C] via-[#121116] to-[#1A1311] text-white'
        : 'bg-gradient-to-br from-[#FFF8F2] via-[#FFECE0] to-[#FFF5EE] text-[#1C1C1E]';

  const appCardClass = isDark
    ? liquidGlassEnabled
      ? 'border border-white/15 bg-white/[0.08] backdrop-blur-xl text-white'
      : 'border border-white/10 bg-zinc-900/95 text-white'
    : liquidGlassEnabled
      ? 'border border-white/75 bg-white/45 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_28px_-14px_rgba(140,48,16,0.2)] text-[#1C1C1E]'
      : 'border border-black/10 bg-white text-[#1C1C1E]';

  const appMutedClass = isDark ? 'text-zinc-400' : 'text-[#525259]';

  return (
    <section id="try-app" className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <span className="liquid-glass-inset inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FF6B00]">
              <Sparkles className="h-3.5 w-3.5" />
              Try App Live
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1C1C1E] sm:text-4xl">
              Experience CasCade right in your browser
            </h2>
            <p className="text-sm text-[#4A4A52] sm:text-base">
              Tap any song to listen with our live Web Audio synthesizer &amp; 3-band EQ, switch
              between all 5 tabs, customize themes, save favourites, and test synchronized lyrics.
            </p>
          </div>

          <div className="liquid-glass-inset flex items-center gap-1.5 self-start rounded-full p-1">
            <button
              type="button"
              onClick={() => setWideMode(false)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                !wideMode ? 'cascade-btn-primary' : 'text-zinc-700 hover:bg-white/45'
              }`}
            >
              Phone Frame
            </button>
            <button
              type="button"
              onClick={() => setWideMode(true)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                wideMode ? 'cascade-btn-primary' : 'text-zinc-700 hover:bg-white/45'
              }`}
            >
              Expanded View
            </button>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Studio Control Panel */}
          <div className={`space-y-4 ${wideMode ? 'lg:col-span-4' : 'lg:col-span-5'}`}>
            <GlassCard className="space-y-5 p-6">
              <div className="space-y-2">
                <label
                  htmlFor="try-app-name"
                  className="text-xs font-bold uppercase tracking-wider text-[#C83316]"
                >
                  Personalize Listener Name
                </label>
                <input
                  id="try-app-name"
                  type="text"
                  maxLength={20}
                  value={listenerName}
                  onChange={(e) => setListenerName(e.target.value)}
                  placeholder="Your name"
                  className="liquid-glass-inset w-full rounded-2xl px-4 py-2.5 text-sm font-semibold text-[#1C1C1E] outline-none focus:ring-2 focus:ring-[#FF6B00]/50"
                />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#C83316]">
                  Music Language Filter
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setLanguage(lang);
                        setSelectedArtist(null);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        language === lang
                          ? 'cascade-btn-primary'
                          : 'liquid-glass-pill text-zinc-800'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#C83316]">
                  App Appearance Mode
                </div>
                <div className="liquid-glass-inset grid grid-cols-3 gap-1.5 rounded-2xl p-1">
                  {(['light', 'dark', 'amoled'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setThemeMode(mode)}
                      className={`rounded-xl py-2 text-xs font-bold capitalize transition ${
                        themeMode === mode
                          ? 'cascade-btn-primary'
                          : 'text-zinc-700 hover:bg-white/45'
                      }`}
                    >
                      {mode === 'light' ? 'Light' : mode === 'dark' ? 'Dark' : 'AMOLED'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#C83316]">
                  Live Audio Equalizer (Web Audio)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {EQ_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setEqPreset(preset.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        eqPreset === preset.id
                          ? 'cascade-btn-primary'
                          : 'liquid-glass-pill text-zinc-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="liquid-glass-inset space-y-2 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C1C1E]">
                    {isPlaying ? 'Now Playing (Live Audio)' : 'Ready to Play'}
                  </span>
                  {isPlaying ? <WaveformBars compact /> : null}
                </div>
                <div className="text-sm font-bold text-[#C83316]">{currentTrack.title}</div>
                <div className="text-xs text-[#4A4A52]">
                  {currentTrack.artist} &bull; {formatPlaybackTime(currentTimeSec)} /{' '}
                  {formatPlaybackTime(currentTrack.durationSec)}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    className="cascade-btn-primary liquid-sheen inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Pause' : 'Play Sound'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setNowPlayingOpen(true)}
                    className="liquid-glass-pill rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E]"
                  >
                    Open Player
                  </button>
                  <button
                    type="button"
                    onClick={() => setWelcomeOpen(true)}
                    className="liquid-glass-pill rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E]"
                  >
                    Replay Intro
                  </button>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Right Interactive CasCade App Frame */}
          <div className={`flex justify-center ${wideMode ? 'lg:col-span-8' : 'lg:col-span-7'}`}>
            <div
              className={`liquid-device-bezel relative w-full transition-all duration-500 ${
                wideMode ? 'max-w-full rounded-[38px] p-3' : 'max-w-[390px] rounded-[48px] p-2.5'
              }`}
            >
              <div
                className={`relative flex h-[670px] flex-col overflow-hidden border border-white/40 transition-colors duration-300 ${
                  wideMode ? 'rounded-[28px]' : 'rounded-[38px]'
                } ${appBgClass}`}
              >
                {/* Toast Notification */}
                {toast ? (
                  <div className="animate-panel-reveal pointer-events-none absolute left-1/2 top-14 z-40 -translate-x-1/2 rounded-full border border-white/40 bg-zinc-900/85 px-4 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md">
                    {toast}
                  </div>
                ) : null}

                {/* App Top Bar */}
                <div
                  className={`flex shrink-0 items-center justify-between border-b px-4 py-3 backdrop-blur-xl ${
                    isDark ? 'border-white/10 bg-white/[0.04]' : 'border-white/60 bg-white/40'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <img
                      src="/images/cascade-logo.png"
                      alt="CasCade"
                      className="h-5 w-auto object-contain"
                    />
                    <span className="rounded-full bg-[#FF6B00]/15 px-2 py-0.5 text-[10px] font-bold text-[#FF6B00]">
                      LIVE
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSearchOpen((v) => !v)}
                      aria-label="Search music in app"
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                        searchOpen
                          ? 'bg-[#FF6B00] text-white'
                          : isDark
                            ? 'bg-white/10 text-white hover:bg-white/20'
                            : 'bg-white/70 text-[#1C1C1E] hover:bg-white'
                      }`}
                    >
                      <Search className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      aria-label="Open app settings"
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                        isDark
                          ? 'bg-white/10 text-white hover:bg-white/20'
                          : 'bg-white/70 text-[#1C1C1E] hover:bg-white'
                      }`}
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Expandable In-App Search Bar */}
                {searchOpen ? (
                  <div
                    className={`animate-panel-reveal shrink-0 border-b px-4 py-2.5 ${
                      isDark ? 'border-white/10 bg-white/[0.04]' : 'border-white/60 bg-white/50'
                    }`}
                  >
                    <div className="relative flex items-center">
                      <Search className={`absolute left-3 h-3.5 w-3.5 ${appMutedClass}`} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search songs, artists, moods..."
                        className={`w-full rounded-full py-1.5 pl-8 pr-8 text-xs outline-none ${
                          isDark
                            ? 'bg-white/10 text-white placeholder-zinc-400'
                            : 'bg-white/80 text-[#1C1C1E] placeholder-zinc-500'
                        }`}
                      />
                      {searchQuery ? (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 text-zinc-400 hover:text-[#FF6B00]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {/* Main Scrollable Viewport */}
                <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-32 pt-3">
                  {/* HOME TAB */}
                  {activeTab === 'home' ? (
                    <div className="animate-panel-reveal space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`text-[11px] font-semibold ${appMutedClass}`}>
                            Welcome back
                          </div>
                          <div className="font-display text-lg font-extrabold">
                            {listenerName.trim() || 'Listener'}&apos;s Mix
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFeedSeed((s) => s + 1);
                            showToast('Refreshed Bento recommendations');
                          }}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${appCardClass}`}
                        >
                          <RefreshCw className="h-3 w-3 text-[#FF6B00]" />
                          Refresh
                        </button>
                      </div>

                      {/* Hero Bento Card */}
                      <div
                        className="relative overflow-hidden rounded-[24px] p-4 text-white shadow-lg"
                        style={{
                          background: `linear-gradient(135deg, ${heroRecommendation.coverFrom} 0%, ${heroRecommendation.coverVia} 55%, ${heroRecommendation.coverTo} 100%)`,
                        }}
                      >
                        <div className="flex items-center gap-3.5">
                          <TryAppArtwork
                            track={heroRecommendation}
                            isPlaying={isPlaying && currentTrack.id === heroRecommendation.id}
                          />
                          <div className="min-w-0 flex-1">
                            <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                              Recommended For You
                            </span>
                            <div className="mt-1 truncate font-display text-base font-extrabold">
                              {heroRecommendation.title}
                            </div>
                            <div className="truncate text-xs text-white/85">
                              {heroRecommendation.artist} &bull; {heroRecommendation.language}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => playTrack(heroRecommendation, filteredTracks)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#1C1C1E] shadow transition hover:scale-105 active:scale-95"
                          >
                            {isPlaying && currentTrack.id === heroRecommendation.id ? (
                              <Pause className="h-3.5 w-3.5 text-[#FF6B00]" />
                            ) : (
                              <Play className="h-3.5 w-3.5 fill-[#FF6B00] text-[#FF6B00]" />
                            )}
                            {isPlaying && currentTrack.id === heroRecommendation.id
                              ? 'Playing'
                              : 'Play Now'}
                          </button>
                          <button
                            type="button"
                            onClick={() => addToQueue(heroRecommendation)}
                            className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/30"
                          >
                            <ListPlus className="h-3.5 w-3.5" />
                            Queue
                          </button>
                        </div>
                      </div>

                      {/* Circular Artist Row */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold">Your Artists</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('artists')}
                            className="text-[11px] font-bold text-[#FF6B00]"
                          >
                            See all
                          </button>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-1">
                          {filteredArtists.map((artist) => (
                            <button
                              key={artist.id}
                              type="button"
                              onClick={() => {
                                setSelectedArtist(artist);
                                setActiveTab('artists');
                              }}
                              className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center"
                            >
                              <span
                                className="flex h-14 w-14 items-center justify-center rounded-full text-sm font-extrabold text-white shadow-md transition-transform hover:scale-105"
                                style={{
                                  background: `linear-gradient(135deg, ${artist.accentFrom}, ${artist.accentTo})`,
                                }}
                              >
                                {artist.initials}
                              </span>
                              <span className="w-full truncate text-[10px] font-semibold">
                                {artist.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Quick Picks List */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold">
                          Quick Picks ({filteredTracks.length})
                        </div>
                        {filteredTracks.length === 0 ? (
                          <div className={`rounded-2xl p-4 text-xs ${appCardClass}`}>
                            No tracks match &ldquo;{searchQuery}&rdquo;. Try clearing filters.
                          </div>
                        ) : (
                          <div className={wideMode ? 'grid gap-2.5 sm:grid-cols-2' : 'space-y-2'}>
                            {filteredTracks.map((track) => {
                              const active = currentTrack.id === track.id;
                              const isFav = favorites.includes(track.id);
                              return (
                                <div
                                  key={track.id}
                                  className={`flex items-center gap-3 rounded-2xl p-2.5 transition ${appCardClass} ${
                                    active ? 'ring-2 ring-[#FF6B00]/60' : ''
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => playTrack(track, filteredTracks)}
                                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                                  >
                                    <TryAppArtwork
                                      track={track}
                                      isPlaying={isPlaying && active}
                                      size="sm"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <div className="truncate text-xs font-bold">{track.title}</div>
                                      <div className={`truncate text-[11px] ${appMutedClass}`}>
                                        {track.artist} &bull; {track.mood}
                                      </div>
                                    </div>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleFavorite(track.id)}
                                    aria-label={`Favourite ${track.title}`}
                                    className="p-1.5 text-zinc-400 hover:text-[#FF3B30]"
                                  >
                                    <Heart
                                      className={`h-3.5 w-3.5 ${
                                        isFav ? 'fill-[#FF3B30] text-[#FF3B30]' : ''
                                      }`}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => addTrackToFirstPlaylist(track.id)}
                                    aria-label={`Add ${track.title} to playlist`}
                                    className="p-1.5 text-zinc-400 hover:text-[#FF6B00]"
                                  >
                                    <ListPlus className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null}

                  {/* EXPLORE TAB */}
                  {activeTab === 'explore' ? (
                    <div className="animate-panel-reveal space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="font-display text-lg font-extrabold">
                          Explore Moods &amp; Genres
                        </div>
                        {selectedMood ? (
                          <button
                            type="button"
                            onClick={() => setSelectedMood(null)}
                            className="text-xs font-bold text-[#FF6B00]"
                          >
                            Reset
                          </button>
                        ) : null}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {EXPLORE_MOODS.map((mood) => {
                          const active = selectedMood === mood.id;
                          return (
                            <button
                              key={mood.id}
                              type="button"
                              onClick={() => setSelectedMood(active ? null : mood.id)}
                              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${mood.gradient} p-3.5 text-left text-white shadow transition hover:scale-[1.02] ${
                                active ? 'ring-2 ring-white' : ''
                              }`}
                            >
                              <div className="text-xs font-extrabold">{mood.label}</div>
                              <div className="mt-0.5 text-[10px] text-white/85">
                                Tap to filter mix
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold">
                          {selectedMood ? `${selectedMood} Tracks` : 'Trending Across Languages'}
                        </div>
                        {filteredTracks.map((track) => (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => playTrack(track, filteredTracks)}
                            className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ${appCardClass}`}
                          >
                            <TryAppArtwork
                              track={track}
                              isPlaying={isPlaying && currentTrack.id === track.id}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-bold">{track.title}</div>
                              <div className={`truncate text-[11px] ${appMutedClass}`}>
                                {track.artist} &bull; {track.album}
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold text-[#FF6B00]">
                              {formatPlaybackTime(track.durationSec)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* ARTISTS TAB */}
                  {activeTab === 'artists' ? (
                    <div className="animate-panel-reveal space-y-4">
                      {selectedArtist ? (
                        <div className="space-y-3">
                          <button
                            type="button"
                            onClick={() => setSelectedArtist(null)}
                            className="text-xs font-bold text-[#FF6B00]"
                          >
                            &larr; All Artists
                          </button>
                          <div className={`flex items-center gap-3.5 rounded-2xl p-4 ${appCardClass}`}>
                            <span
                              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white shadow"
                              style={{
                                background: `linear-gradient(135deg, ${selectedArtist.accentFrom}, ${selectedArtist.accentTo})`,
                              }}
                            >
                              {selectedArtist.initials}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="font-display text-base font-extrabold">
                                {selectedArtist.name}
                              </div>
                              <div className={`text-xs ${appMutedClass}`}>
                                {selectedArtist.role} &bull; {selectedArtist.followers}
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            {DEMO_TRACKS.filter((t) => t.artistId === selectedArtist.id).map(
                              (track) => (
                                <button
                                  key={track.id}
                                  type="button"
                                  onClick={() => playTrack(track)}
                                  className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ${appCardClass}`}
                                >
                                  <TryAppArtwork
                                    track={track}
                                    isPlaying={isPlaying && currentTrack.id === track.id}
                                    size="sm"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-xs font-bold">{track.title}</div>
                                    <div className={`truncate text-[11px] ${appMutedClass}`}>
                                      {track.album} &bull; {track.mood}
                                    </div>
                                  </div>
                                  <Play className="h-4 w-4 text-[#FF6B00]" />
                                </button>
                              ),
                            )}
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="font-display text-lg font-extrabold">Artists</div>
                          <div className="grid grid-cols-2 gap-2.5">
                            {filteredArtists.map((artist) => (
                              <button
                                key={artist.id}
                                type="button"
                                onClick={() => setSelectedArtist(artist)}
                                className={`flex flex-col items-center gap-2 rounded-2xl p-4 text-center transition hover:-translate-y-0.5 ${appCardClass}`}
                              >
                                <span
                                  className="flex h-14 w-14 items-center justify-center rounded-full text-sm font-extrabold text-white shadow"
                                  style={{
                                    background: `linear-gradient(135deg, ${artist.accentFrom}, ${artist.accentTo})`,
                                  }}
                                >
                                  {artist.initials}
                                </span>
                                <div>
                                  <div className="text-xs font-bold">{artist.name}</div>
                                  <div className={`text-[10px] ${appMutedClass}`}>
                                    {artist.language}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ) : null}

                  {/* VIDEOS TAB */}
                  {activeTab === 'videos' ? (
                    <div className="animate-panel-reveal space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="font-display text-lg font-extrabold">Music Videos</div>
                        <button
                          type="button"
                          onClick={() => setAudioOnlyVideo((v) => !v)}
                          className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                            audioOnlyVideo ? 'bg-[#FF6B00] text-white' : appCardClass
                          }`}
                        >
                          {audioOnlyVideo ? 'Audio Mode' : 'Video Mode'}
                        </button>
                      </div>

                      <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {(['All', 'Recommended', 'Official', 'From Artists', 'Trending'] as const).map(
                          (cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setVideoCategory(cat)}
                              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                                videoCategory === cat ? 'bg-[#FF6B00] text-white' : appCardClass
                              }`}
                            >
                              {cat}
                            </button>
                          ),
                        )}
                      </div>

                      <div className={wideMode ? 'grid gap-3 sm:grid-cols-2' : 'space-y-3'}>
                        {videoTracks.map((track) => {
                          const active = isPlaying && currentTrack.id === track.id;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              onClick={() => playTrack(track, videoTracks)}
                              className={`w-full overflow-hidden rounded-2xl text-left ${appCardClass}`}
                            >
                              <div
                                className="relative flex aspect-video items-center justify-center p-4 text-white"
                                style={{
                                  background: `linear-gradient(135deg, ${track.coverFrom}, ${track.coverVia}, ${track.coverTo})`,
                                }}
                              >
                                {active && !audioOnlyVideo ? (
                                  <div className="flex flex-col items-center gap-2">
                                    <WaveformBars />
                                    <span className="rounded-full bg-black/35 px-3 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                                      Visual Stream Active
                                    </span>
                                  </div>
                                ) : (
                                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/25 backdrop-blur-md">
                                    <Play className="h-5 w-5 fill-white text-white" />
                                  </span>
                                )}
                                <span className="absolute right-2.5 top-2.5 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
                                  {track.videoCategory}
                                </span>
                              </div>
                              <div className="p-3">
                                <div className="text-xs font-bold">{track.title}</div>
                                <div className={`text-[11px] ${appMutedClass}`}>
                                  {track.artist} &bull; {audioOnlyVideo ? 'Audio Only' : '16:9 HD'}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {/* LIBRARY TAB */}
                  {activeTab === 'library' ? (
                    <div className="animate-panel-reveal space-y-4">
                      <div className="font-display text-lg font-extrabold">Your Library</div>

                      {/* CasCade Wrapped Live Card */}
                      <div className="rounded-[22px] bg-gradient-to-br from-[#FF7A1A] via-[#FF5418] to-[#C83316] p-4 text-white shadow-lg">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-white/80">
                          CasCade Wrapped Preview
                        </div>
                        <div className="mt-1 font-display text-base font-extrabold">
                          {tracksPlayedCount} tracks played &bull; {favorites.length} favourites
                        </div>
                        <div className="mt-1 text-xs text-white/85">
                          Top Mood: {currentTrack.mood} &bull; EQ:{' '}
                          {EQ_PRESETS.find((p) => p.id === eqPreset)?.label}
                        </div>
                      </div>

                      {/* Create Playlist */}
                      <form onSubmit={createPlaylist} className="flex gap-2">
                        <input
                          type="text"
                          value={newPlaylistName}
                          onChange={(e) => setNewPlaylistName(e.target.value)}
                          placeholder="New playlist name..."
                          className={`flex-1 rounded-full px-3.5 py-2 text-xs outline-none ${appCardClass}`}
                        />
                        <button
                          type="submit"
                          className="cascade-btn-primary inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Create
                        </button>
                      </form>

                      <div className="space-y-2">
                        <div className="text-xs font-bold">Playlists ({playlists.length})</div>
                        {playlists.map((pl) => {
                          const firstTrack =
                            DEMO_TRACKS.find((t) => t.id === pl.trackIds[0]) ?? DEMO_TRACKS[0];
                          const plTracks = DEMO_TRACKS.filter((t) => pl.trackIds.includes(t.id));
                          return (
                            <button
                              key={pl.id}
                              type="button"
                              onClick={() =>
                                playTrack(firstTrack, plTracks.length > 0 ? plTracks : DEMO_TRACKS)
                              }
                              className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ${appCardClass}`}
                            >
                              <TryAppArtwork track={firstTrack} size="sm" />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-bold">{pl.name}</div>
                                <div className={`truncate text-[11px] ${appMutedClass}`}>
                                  {pl.trackIds.length} songs &bull; {pl.subtitle}
                                </div>
                              </div>
                              <Play className="h-4 w-4 text-[#FF6B00]" />
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold">Favourites ({favorites.length})</div>
                        {favorites.length === 0 ? (
                          <div className={`rounded-2xl p-3 text-xs ${appCardClass}`}>
                            Tap the heart icon on any track to save it here.
                          </div>
                        ) : (
                          favorites.map((id) => {
                            const track = DEMO_TRACKS.find((t) => t.id === id);
                            if (!track) return null;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => playTrack(track)}
                                className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ${appCardClass}`}
                              >
                                <TryAppArtwork track={track} size="sm" />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-xs font-bold">{track.title}</div>
                                  <div className={`truncate text-[11px] ${appMutedClass}`}>
                                    {track.artist}
                                  </div>
                                </div>
                                <Heart className="h-3.5 w-3.5 fill-[#FF3B30] text-[#FF3B30]" />
                              </button>
                            );
                          })
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold">
                          Recently Played ({recentlyPlayed.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {recentlyPlayed.map((id) => {
                            const t = DEMO_TRACKS.find((x) => x.id === id);
                            if (!t) return null;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => playTrack(t)}
                                className={`rounded-full px-3 py-1 text-[11px] font-semibold ${appCardClass}`}
                              >
                                {t.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Frosted Floating Mini-Player + 5-Tab Liquid Glass Bottom Bar */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 space-y-2">
                  {/* Mini-Player */}
                  <div
                    className={`pointer-events-auto overflow-hidden rounded-[22px] border backdrop-blur-2xl transition ${
                      isDark
                        ? 'border-white/20 bg-zinc-900/75 text-white shadow-xl'
                        : 'border-white/85 bg-white/65 text-[#1C1C1E] shadow-[0_14px_30px_-12px_rgba(140,48,16,0.28)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 p-2">
                      <button
                        type="button"
                        onClick={() => setNowPlayingOpen(true)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <TryAppArtwork track={currentTrack} isPlaying={isPlaying} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-bold">{currentTrack.title}</div>
                          <div className={`truncate text-[10px] ${appMutedClass}`}>
                            {currentTrack.artist}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={togglePlayPause}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A1A] to-[#FF3B30] text-white shadow"
                      >
                        {isPlaying ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-white" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next track"
                        className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5"
                      >
                        <SkipForward className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="h-0.5 w-full bg-black/10">
                      <div
                        className="h-full bg-gradient-to-r from-[#FF6B00] to-[#FF3B30] transition-all duration-150"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* 5-Tab Navigation Bar */}
                  <nav
                    aria-label="CasCade preview tabs"
                    className={`pointer-events-auto grid grid-cols-5 rounded-full border p-1 backdrop-blur-2xl ${
                      isDark
                        ? 'border-white/15 bg-zinc-900/75 text-zinc-300'
                        : 'border-white/85 bg-white/65 text-zinc-700 shadow-lg'
                    }`}
                  >
                    {(
                      [
                        { id: 'home', label: 'Home', Icon: Home },
                        { id: 'explore', label: 'Explore', Icon: Compass },
                        { id: 'artists', label: 'Artists', Icon: UserRound },
                        { id: 'videos', label: 'Videos', Icon: Video },
                        { id: 'library', label: 'Library', Icon: FolderHeart },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = activeTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setActiveTab(id)}
                          className={`flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-bold transition ${
                            active
                              ? 'bg-gradient-to-r from-[#FF6B00]/15 to-[#FF3B30]/15 text-[#FF6B00]'
                              : 'hover:text-[#FF6B00]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Full-Screen Now Playing Sheet */}
                {nowPlayingOpen ? (
                  <div
                    className={`animate-panel-reveal absolute inset-0 z-30 flex flex-col justify-between p-5 backdrop-blur-2xl ${
                      isDark
                        ? 'bg-gradient-to-b from-[#201614]/95 via-[#141216]/95 to-black/95 text-white'
                        : 'bg-gradient-to-b from-[#FFF3EA]/95 via-[#FFE5D6]/95 to-[#FFF7F2]/95 text-[#1C1C1E]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setNowPlayingOpen(false)}
                        aria-label="Minimize Now Playing"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${appCardClass}`}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>

                      <div className={`flex gap-1 rounded-full p-1 ${appCardClass}`}>
                        {(
                          [
                            { id: 'art', label: 'Player' },
                            { id: 'lyrics', label: 'Lyrics' },
                            { id: 'queue', label: `Queue (${queue.length})` },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setNowPlayingTab(t.id)}
                            className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                              nowPlayingTab === t.id ? 'bg-[#FF6B00] text-white' : ''
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(currentTrack.id)}
                        aria-label="Toggle favourite"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${appCardClass}`}
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            favorites.includes(currentTrack.id)
                              ? 'fill-[#FF3B30] text-[#FF3B30]'
                              : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Inner Now Playing Stage */}
                    <div className="my-2 flex-1 overflow-y-auto py-2">
                      {nowPlayingTab === 'art' ? (
                        <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                          <TryAppArtwork track={currentTrack} isPlaying={isPlaying} size="lg" />
                          <div>
                            <div className="font-display text-lg font-extrabold">
                              {currentTrack.title}
                            </div>
                            <div className={`text-xs ${appMutedClass}`}>
                              {currentTrack.artist} &bull; {currentTrack.album}
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {nowPlayingTab === 'lyrics' ? (
                        <div className="space-y-2.5 px-2 py-2">
                          <div className={`text-[11px] font-bold uppercase ${appMutedClass}`}>
                            Tap any line to seek
                          </div>
                          {currentTrack.lyrics.map((line, i) => {
                            const active = i === activeLyricIndex;
                            return (
                              <button
                                key={line.timeSec}
                                type="button"
                                onClick={() => handleSeek(line.timeSec)}
                                className={`block w-full rounded-xl px-3 py-2 text-left text-sm transition ${
                                  active
                                    ? 'bg-[#FF6B00]/15 font-extrabold text-[#FF6B00]'
                                    : `${appMutedClass} font-medium hover:bg-white/20`
                                }`}
                              >
                                {line.text}
                              </button>
                            );
                          })}
                        </div>
                      ) : null}

                      {nowPlayingTab === 'queue' ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="inline-flex items-center gap-1.5">
                              <ListMusic className="h-4 w-4 text-[#FF6B00]" />
                              Up Next
                            </span>
                          </div>
                          {queue.map((item) => (
                            <div
                              key={item.id}
                              className={`flex items-center gap-2.5 rounded-2xl p-2 ${appCardClass} ${
                                item.id === currentTrack.id ? 'ring-2 ring-[#FF6B00]/60' : ''
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => playTrack(item)}
                                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                              >
                                <TryAppArtwork track={item} size="sm" />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-xs font-bold">{item.title}</div>
                                  <div className={`truncate text-[10px] ${appMutedClass}`}>
                                    {item.artist}
                                  </div>
                                </div>
                              </button>
                              {queue.length > 1 ? (
                                <button
                                  type="button"
                                  onClick={() => removeFromQueue(item.id)}
                                  aria-label={`Remove ${item.title}`}
                                  className="p-1.5 text-zinc-400 hover:text-red-500"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    {/* Seek + Playback + Volume Controls */}
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <input
                          type="range"
                          min={0}
                          max={currentTrack.durationSec}
                          step={0.5}
                          value={currentTimeSec}
                          onChange={(e) => handleSeek(Number(e.target.value))}
                          aria-label="Seek track position"
                          className="h-1.5 w-full cursor-pointer accent-[#FF6B00]"
                        />
                        <div className={`flex justify-between text-[10px] font-semibold ${appMutedClass}`}>
                          <span>{formatPlaybackTime(currentTimeSec)}</span>
                          <span>{formatPlaybackTime(currentTrack.durationSec)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-2">
                        <button
                          type="button"
                          onClick={() => setShuffleOn((v) => !v)}
                          aria-label="Toggle shuffle"
                          className={shuffleOn ? 'text-[#FF6B00]' : appMutedClass}
                        >
                          <Shuffle className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous track"
                          className="p-2 hover:text-[#FF6B00]"
                        >
                          <SkipBack className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={togglePlayPause}
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A1A] to-[#FF3B30] text-white shadow-lg transition hover:scale-105 active:scale-95"
                        >
                          {isPlaying ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5 fill-white" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next track"
                          className="p-2 hover:text-[#FF6B00]"
                        >
                          <SkipForward className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRepeatOn((v) => !v)}
                          aria-label="Toggle repeat"
                          className={repeatOn ? 'text-[#FF6B00]' : appMutedClass}
                        >
                          <Repeat className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2.5 pt-1">
                        <Volume2 className={`h-4 w-4 ${appMutedClass}`} />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.02}
                          value={volume}
                          onChange={(e) => setVolume(Number(e.target.value))}
                          aria-label="Volume"
                          className="h-1 flex-1 cursor-pointer accent-[#FF6B00]"
                        />
                        <button
                          type="button"
                          onClick={() => setSettingsOpen(true)}
                          aria-label="Equalizer settings"
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${appCardClass}`}
                        >
                          <SlidersHorizontal className="h-3 w-3 text-[#FF6B00]" />
                          {EQ_PRESETS.find((p) => p.id === eqPreset)?.label}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Settings Sheet Overlay */}
                {settingsOpen ? (
                  <div
                    className={`animate-panel-reveal absolute inset-0 z-40 flex flex-col justify-between p-5 backdrop-blur-2xl ${
                      isDark ? 'bg-zinc-950/92 text-white' : 'bg-[#FFF7F2]/92 text-[#1C1C1E]'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="font-display text-lg font-extrabold">Settings</div>
                        <button
                          type="button"
                          onClick={() => setSettingsOpen(false)}
                          aria-label="Close settings"
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${appCardClass}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className={`space-y-2 rounded-2xl p-3.5 ${appCardClass}`}>
                        <div className="text-xs font-bold">Appearance</div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(['light', 'dark', 'amoled'] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setThemeMode(m)}
                              className={`rounded-xl py-1.5 text-xs font-bold capitalize ${
                                themeMode === m
                                  ? 'bg-[#FF6B00] text-white'
                                  : isDark
                                    ? 'bg-white/10'
                                    : 'bg-white/70'
                              }`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className={`flex items-center justify-between rounded-2xl p-3.5 ${appCardClass}`}>
                        <div>
                          <div className="text-xs font-bold">Liquid Glass Surfaces</div>
                          <div className={`text-[10px] ${appMutedClass}`}>
                            Frosted translucent navigation &amp; cards
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLiquidGlassEnabled((v) => !v)}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            liquidGlassEnabled ? 'bg-[#FF6B00] text-white' : 'bg-zinc-300 text-zinc-800'
                          }`}
                        >
                          {liquidGlassEnabled ? 'On' : 'Off'}
                        </button>
                      </div>

                      <div className={`space-y-2 rounded-2xl p-3.5 ${appCardClass}`}>
                        <div className="text-xs font-bold">Equalizer Preset</div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {EQ_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setEqPreset(preset.id)}
                              className={`rounded-xl py-1.5 text-xs font-bold ${
                                eqPreset === preset.id
                                  ? 'bg-[#FF6B00] text-white'
                                  : isDark
                                    ? 'bg-white/10'
                                    : 'bg-white/70'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        setWelcomeOpen(true);
                      }}
                      className="cascade-btn-primary w-full rounded-full py-2.5 text-xs font-bold"
                    >
                      Replay CasCade Intro
                    </button>
                  </div>
                ) : null}

                {/* Startup Welcome Overlay */}
                {welcomeOpen ? (
                  <div className="animate-panel-reveal absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-gradient-to-br from-[#FFF6EE] via-[#FFE5D3] to-[#FFD5BF] p-6 text-center text-[#1C1C1E]">
                    <WaveformBars />
                    <img
                      src="/images/cascade-logo.png"
                      alt="CasCade"
                      className="h-9 w-auto object-contain"
                    />
                    <div className="space-y-1.5">
                      <div className="font-display text-2xl font-extrabold">
                        Welcome, {listenerName.trim() || 'Listener'}
                      </div>
                      <p className="text-xs text-[#4A4A52]">
                        Personalized for {language === 'All' ? 'Global & Tamil' : language} music
                        with Signature Liquid Glass.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setWelcomeOpen(false);
                        playTrack(heroRecommendation);
                      }}
                      className="cascade-btn-primary liquid-sheen rounded-full px-6 py-2.5 text-xs font-bold"
                    >
                      Start Listening
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
