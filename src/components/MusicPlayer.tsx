import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "Neon Drive",
    artist: "AI Synth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "Cyber City",
    artist: "AI Darkwave",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "Digital Horizon",
    artist: "AI Chill",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSkipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const handleSkipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnded = () => {
    handleSkipForward();
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-50">
      <div className="bg-[#050505] border-4 border-[#00ffff] p-4 shadow-[8px_8px_0px_#ff00ff] flex flex-col gap-3 relative overflow-hidden">
        
        {/* Decorative glitch lines */}
        <div className="absolute top-0 left-0 w-full h-1 bg-[#ff00ff] opacity-50 animate-pulse" />
        <div className="absolute bottom-0 right-0 w-1/2 h-1 bg-[#00ffff] opacity-50" />

        {/* Track Info */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h3 className="text-[#00ffff] font-display text-xs uppercase tracking-widest glitch-text" data-text={currentTrack.title}>
              {currentTrack.title}
            </h3>
            <p className="text-[#ff00ff] font-sans text-lg uppercase tracking-widest mt-1">
              SRC: {currentTrack.artist}
            </p>
          </div>
          
          <button 
            onClick={toggleMute}
            className="text-[#00ffff] hover:text-[#ff00ff] transition-none border-2 border-[#00ffff] p-1 hover:border-[#ff00ff]"
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-4 w-full bg-[#050505] border-2 border-[#ff00ff] relative">
          <div 
            className="h-full bg-[#00ffff] transition-none"
            style={{ width: `${progress}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center mix-blend-difference pointer-events-none">
            <span className="font-sans text-sm text-white">{Math.round(progress)}%</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mt-2">
          <button 
            onClick={handleSkipBack}
            className="text-[#ff00ff] hover:text-[#00ffff] transition-none"
          >
            <SkipBack size={24} />
          </button>
          
          <button 
            onClick={handlePlayPause}
            className="w-12 h-12 flex items-center justify-center bg-[#050505] border-4 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-[#050505] transition-none shadow-[4px_4px_0px_#ff00ff] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]"
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
          </button>
          
          <button 
            onClick={handleSkipForward}
            className="text-[#ff00ff] hover:text-[#00ffff] transition-none"
          >
            <SkipForward size={24} />
          </button>
        </div>

        <audio
          ref={audioRef}
          src={currentTrack.url}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleTrackEnded}
          className="hidden"
        />
      </div>
    </div>
  );
}
