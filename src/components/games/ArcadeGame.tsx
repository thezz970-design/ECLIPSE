import React, { useState, useEffect, useRef } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface ArcadeGameProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

export default function ArcadeGame({ onClose, onUnlock }: ArcadeGameProps) {
  const { playSFX } = useAudio();
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [unlocked, setUnlocked] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWin, setGameWin] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paddleX = useRef(110); // Center of 260px wide screen
  const ballX = useRef(130);
  const ballY = useRef(150);
  const ballDX = useRef(2);
  const ballDY = useRef(-2);
  const requestRef = useRef<number>(0);
  const bricks = useRef<{ x: number; y: number; active: boolean; color: string }[]>([]);

  const isUnlockedRef = useRef(false);

  // Initialize Bricks
  const initBricks = () => {
    const rows = 4;
    const cols = 5;
    const brickW = 42;
    const brickH = 12;
    const brickPadding = 6;
    const offsetTop = 20;
    const offsetLeft = 10;
    const colors = ['#FF007F', '#9B6BFF', '#7DD3C0', '#C9A84C'];

    const newBricks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        newBricks.push({
          x: c * (brickW + brickPadding) + offsetLeft,
          y: r * (brickH + brickPadding) + offsetTop,
          active: true,
          color: colors[r]
        });
      }
    }
    bricks.current = newBricks;
  };

  const startGame = () => {
    initBricks();
    setScore(0);
    setLives(3);
    setGameOver(false);
    setGameWin(false);
    setIsPlaying(true);

    ballX.current = 130;
    ballY.current = 170;
    ballDX.current = 2 * (Math.random() > 0.5 ? 1 : -1);
    ballDY.current = -2;
    paddleX.current = 110;
  };

  // Game loop
  const updatePhysics = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Ball movement
    ballX.current += ballDX.current;
    ballY.current += ballDY.current;

    // Bounce off walls
    if (ballX.current + ballDX.current > canvas.width - 5 || ballX.current + ballDX.current < 5) {
      ballDX.current = -ballDX.current;
      playSFX('click');
    }
    if (ballY.current + ballDY.current < 5) {
      ballDY.current = -ballDY.current;
      playSFX('click');
    } else if (ballY.current + ballDY.current > canvas.height - 15) {
      // Check paddle collision
      if (ballX.current > paddleX.current && ballX.current < paddleX.current + 45) {
        ballDY.current = -ballDY.current;
        // Shift angle based on paddle hit location
        const hitPos = ballX.current - (paddleX.current + 22.5);
        ballDX.current = hitPos * 0.15;
        playSFX('click');
      } else {
        // Lose life
        const nextLives = lives - 1;
        setLives(nextLives);
        playSFX('key');

        if (nextLives === 0) {
          setGameOver(true);
          setIsPlaying(false);
          cancelAnimationFrame(requestRef.current);
          return;
        } else {
          // Reset ball
          ballX.current = 130;
          ballY.current = 160;
          ballDX.current = 2;
          ballDY.current = -2;
        }
      }
    }

    // Brick collision
    let activeBricks = 0;
    bricks.current.forEach(b => {
      if (b.active) {
        activeBricks++;
        // Simple bounding box collision
        if (
          ballX.current > b.x &&
          ballX.current < b.x + 42 &&
          ballY.current > b.y &&
          ballY.current < b.y + 12
        ) {
          b.active = false;
          ballDY.current = -ballDY.current;
          setScore(s => s + 10);
          playSFX('bell');
        }
      }
    });

    if (activeBricks === 0) {
      setGameWin(true);
      setIsPlaying(false);
      playSFX('secret');
      if (!isUnlockedRef.current) {
        isUnlockedRef.current = true;
        setUnlocked(true);
        onUnlock('Arcade High Score! Cabinet unlocked: "Room 418 Code is: neon-vapor-84"');
      }
      cancelAnimationFrame(requestRef.current);
      return;
    }

    // Render Canvas
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw bricks
      bricks.current.forEach(b => {
        if (b.active) {
          ctx.fillStyle = b.color;
          ctx.fillRect(b.x, b.y, 42, 12);
          // Neon glow shadow
          ctx.strokeStyle = '#FFFFFF55';
          ctx.strokeRect(b.x, b.y, 42, 12);
        }
      });

      // Draw paddle
      ctx.fillStyle = '#7DD3C0';
      ctx.fillRect(paddleX.current, canvas.height - 12, 45, 6);
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeRect(paddleX.current, canvas.height - 12, 45, 6);

      // Draw ball
      ctx.fillStyle = '#FF007F';
      ctx.beginPath();
      ctx.arc(ballX.current, ballY.current, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isPlaying) {
      requestRef.current = requestAnimationFrame(updatePhysics);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relativeX = e.clientX - rect.left;
    if (relativeX > 22.5 && relativeX < canvas.width - 22.5) {
      paddleX.current = relativeX - 22.5;
    }
  };

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(updatePhysics);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isPlaying]);

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Arcade cabinet wrapper */}
      <div className="relative max-w-[400px] w-[90vw] bg-[#0E0B10] border-[10px] border-[#2E0854] p-6 shadow-deep flex flex-col items-center"
        style={{
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8), 0 0 50px rgba(255, 0, 127, 0.25)',
        }}>

        <h3 className="font-display text-lg text-[#FF007F] text-shadow-neon-pink tracking-widest uppercase mb-1">ECLIPSE ARCADE</h3>
        <p className="font-body text-[9px] text-mauve uppercase tracking-widest mb-4">Cabin No. 418</p>

        {/* Dashboard stats */}
        <div className="flex justify-between w-full max-w-[260px] bg-noir/80 border border-mauve/20 px-3 py-1.5 text-[10px] font-data mb-4">
          <span className="text-[#7DD3C0]">SCORE: {score}</span>
          <span className="text-pink-400">LIVES: {'♥'.repeat(lives)}</span>
        </div>

        {/* Game screen area */}
        <div className="relative w-[260px] h-[200px] bg-noir border-2 border-mauve/20 shadow-inner rounded-sm overflow-hidden cursor-none">
          {!isPlaying ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-noir/90 z-20 text-center p-4">
              {gameOver && <p className="font-display text-sm text-[#FF007F] mb-1 font-bold animate-pulse">GAME OVER</p>}
              {gameWin && <p className="font-display text-sm text-mint mb-1 font-bold animate-pulse">VICTORY!</p>}

              <button
                onClick={startGame}
                className="px-6 py-2 border-2 border-brass hover:bg-brass hover:text-noir text-brass font-data text-xs uppercase tracking-wider font-semibold transition-all"
              >
                Insert Coin / Start
              </button>
              <p className="font-data text-[8px] text-mauve mt-3">Move cursor left/right to control paddle</p>
            </div>
          ) : null}

          <canvas
            ref={canvasRef}
            width={260}
            height={200}
            onMouseMove={handleMouseMove}
            className="block w-full h-full bg-noir"
          />
        </div>

        {/* Unlock feedback */}
        {unlocked && (
          <div className="mt-4 p-2.5 bg-mint/10 border border-mint/20 text-center w-full max-w-[260px]">
            <span className="font-data text-[9px] text-mint uppercase tracking-wider block">✓ Challenge Completed</span>
            <p className="font-data text-xs text-smoke mt-1 font-semibold leading-relaxed">
              "Room 418 Code is: neon-vapor-84"
            </p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider"
        >
          Leave Arcade Cabinet
        </button>
      </div>
    </div>
  );
}
