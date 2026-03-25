/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { Gamepad2 } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center py-8 px-4 animate-tear">
      {/* CRT & Static Overlays */}
      <div className="crt-overlay" />
      <div className="static-noise" />

      {/* Background Grid Effect */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, #d946ef 1px, transparent 1px),
            linear-gradient(to bottom, #d946ef 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          transform: 'perspective(500px) rotateX(60deg) translateY(-100px) translateZ(-200px)',
        }}
      />
      
      {/* Header */}
      <header className="z-10 flex flex-col items-center mb-8 text-center">
        <div className="flex items-center gap-3 mb-2">
          <Gamepad2 className="w-10 h-10 text-cyan-400 animate-pulse" />
          <h1 className="text-4xl md:text-5xl font-glitch uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 text-shadow-neon-cyan glitch-text" data-text="NEURAL_LINK.exe">
            NEURAL_LINK.exe
          </h1>
        </div>
        <p className="text-fuchsia-400 font-digital text-xl tracking-widest uppercase">
          [ AUDIO_STREAM_ACTIVE ]
        </p>
      </header>

      {/* Main Content */}
      <main className="z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column (Empty or future features) */}
        <div className="hidden lg:block"></div>

        {/* Center Game Area */}
        <div className="lg:col-span-1 flex justify-center">
          <SnakeGame />
        </div>

        {/* Right Column Player */}
        <div className="lg:col-span-1 flex justify-center lg:justify-end mt-8 lg:mt-0">
          <MusicPlayer />
        </div>
      </main>
    </div>
  );
}
