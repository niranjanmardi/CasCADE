import { useEffect } from 'react';
import { usePlayer } from './usePlayer';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export function useKeyboardShortcuts(): void {
  const {
    currentTrack,
    currentTimeSec,
    togglePlayPause,
    seek,
    nextTrack,
    previousTrack,
    toggleMute,
    nowPlayingOpen,
    setNowPlayingOpen,
  } = usePlayer();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isTypingTarget(e.target)) return;

      if (e.key === 'Escape' && nowPlayingOpen) {
        setNowPlayingOpen(false);
        return;
      }

      if (!currentTrack) return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === 'ArrowRight' && e.shiftKey) {
        e.preventDefault();
        nextTrack();
      } else if (e.key === 'ArrowLeft' && e.shiftKey) {
        e.preventDefault();
        previousTrack();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seek(currentTimeSec + 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seek(Math.max(0, currentTimeSec - 5));
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setNowPlayingOpen(!nowPlayingOpen);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentTrack,
    currentTimeSec,
    togglePlayPause,
    seek,
    nextTrack,
    previousTrack,
    toggleMute,
    nowPlayingOpen,
    setNowPlayingOpen,
  ]);
}
