import { useCallback, useRef, useEffect, useState } from 'react';

interface UseSoundOptions {
  volume?: number;
  playbackRate?: number;
  loop?: boolean;
}

interface UseSound {
  play: () => void;
  stop: () => void;
  isPlaying: boolean;
  volume: number;
  setVolume: (volume: number) => void;
}

export function useSound(soundPath: string, options: UseSoundOptions = {}): UseSound {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(options.volume ?? 0.7);

  useEffect(() => {
    const audio = new Audio(soundPath);
    audio.volume = volume;
    audio.playbackRate = options.playbackRate ?? 1;
    audio.loop = options.loop ?? false;

    audio.addEventListener('play', () => setIsPlaying(true));
    audio.addEventListener('pause', () => setIsPlaying(false));
    audio.addEventListener('ended', () => setIsPlaying(false));

    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [soundPath, options.playbackRate, options.loop]);

  const play = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((error) => {
        console.warn('Failed to play sound:', error);
      });
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  const setVolume = useCallback((newVolume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, newVolume));
    setVolumeState(clampedVolume);
    if (audioRef.current) {
      audioRef.current.volume = clampedVolume;
    }
  }, []);

  return {
    play,
    stop,
    isPlaying,
    volume,
    setVolume,
  };
}
