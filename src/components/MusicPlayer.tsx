import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Neon Nights (AI Gen)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Cybernetic Pulse (AI Gen)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Synthwave Dreams (AI Gen)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          // Autoplay might be blocked
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    playNext();
  };

  return (
    <div className="bg-gray-900/80 backdrop-blur-md border border-fuchsia-500/50 rounded-2xl p-6 shadow-[0_0_20px_rgba(217,70,239,0.3)] w-full max-w-sm mx-auto flex flex-col items-center gap-4">
      <div className="flex items-center gap-3 text-fuchsia-400">
        <Music className="w-6 h-6 animate-pulse" />
        <h2 className="text-3xl font-glitch tracking-widest uppercase glitch-text" data-text="AUDIO_STREAM">AUDIO_STREAM</h2>
      </div>

      <div className="text-center w-full overflow-hidden">
        <p className="text-cyan-300 font-digital text-xl truncate animate-marquee whitespace-nowrap">
          {currentTrack.title}
        </p>
      </div>

      <div className="flex items-center gap-8 mt-2">
        <button
          onClick={playPrev}
          className="text-cyan-400 hover:text-cyan-300 transition-all focus:outline-none hover:scale-110 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]"
        >
          <SkipBack className="w-8 h-8" />
        </button>

        <button
          onClick={togglePlay}
          className="text-fuchsia-500 hover:text-fuchsia-400 transition-all focus:outline-none hover:scale-110 drop-shadow-[0_0_15px_rgba(217,70,239,1)]"
        >
          {isPlaying ? <Pause className="w-12 h-12" /> : <Play className="w-12 h-12" />}
        </button>

        <button
          onClick={playNext}
          className="text-cyan-400 hover:text-cyan-300 transition-all focus:outline-none hover:scale-110 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]"
        >
          <SkipForward className="w-8 h-8" />
        </button>
      </div>

      <div className="flex items-center justify-between w-full mt-4 pt-4 border-t border-gray-800">
        <button
          onClick={toggleMute}
          className="text-gray-500 hover:text-fuchsia-400 transition-colors focus:outline-none"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div className="flex gap-1">
          {TRACKS.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-2 rounded-full ${
                idx === currentTrackIndex ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]' : 'bg-gray-700'
              }`}
            />
          ))}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleEnded}
        className="hidden"
      />
    </div>
  );
}
