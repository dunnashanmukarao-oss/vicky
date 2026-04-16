import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-[#00ffff] relative overflow-hidden flex flex-col items-center justify-center font-sans crt-flicker">
      {/* Scanlines overlay */}
      <div className="scanlines" />
      
      {/* Screen Tearing Effect Container */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center pb-32 pt-8">
        <div className="absolute top-4 left-4 text-[#ff00ff] font-display text-xs glitch-text" data-text="SYS.ONLINE">SYS.ONLINE</div>
        <div className="absolute top-4 right-4 text-[#00ffff] font-display text-xs glitch-text" data-text="V.1.0.9">V.1.0.9</div>
        
        <SnakeGame />
      </div>

      {/* Music Player Overlay */}
      <MusicPlayer />
    </div>
  );
}
