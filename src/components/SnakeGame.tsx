import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, Play, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const BASE_SPEED = 80;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (!isOnSnake) break;
  }
  return newFood;
};

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const lastTickRef = useRef<number>(0);

  // Game state in refs for the animation loop
  const snakeRef = useRef<Point[]>(INITIAL_SNAKE);
  const directionRef = useRef<Point>(INITIAL_DIRECTION);
  const nextDirectionRef = useRef<Point>(INITIAL_DIRECTION);
  const foodRef = useRef<Point>({ x: 5, y: 5 });

  // UI state
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    foodRef.current = generateFood(INITIAL_SNAKE);
    const savedHighScore = localStorage.getItem('snakeHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) return;

      if (e.key === ' ' || e.key === 'Escape') {
        if (hasStarted) {
          setIsPaused(p => !p);
        } else {
          setHasStarted(true);
        }
        return;
      }

      if (isPaused || !hasStarted) return;

      const { x: dx, y: dy } = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (dy !== 1) nextDirectionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (dy !== -1) nextDirectionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (dx !== 1) nextDirectionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (dx !== -1) nextDirectionRef.current = { x: 1, y: 0 };
          break;
      }
    },
    [gameOver, isPaused, hasStarted]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cellSize = width / GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, width, height);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(width, i * cellSize);
      ctx.stroke();
    }

    // Draw food
    const food = foodRef.current;
    ctx.fillStyle = '#d946ef';
    ctx.shadowColor = '#d946ef';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(food.x * cellSize + cellSize / 2, food.y * cellSize + cellSize / 2, cellSize / 2 - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw snake
    const snake = snakeRef.current;
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      
      if (isHead) {
        ctx.fillStyle = '#67e8f9';
        ctx.shadowColor = '#67e8f9';
        ctx.shadowBlur = 20;
      } else {
        const intensity = Math.max(0.15, 1 - (index / snake.length));
        ctx.fillStyle = `rgba(34, 211, 238, ${intensity})`;
        ctx.shadowColor = `rgba(34, 211, 238, ${intensity * 1.5})`;
        ctx.shadowBlur = 15 * intensity;
      }

      ctx.fillRect(segment.x * cellSize + 2, segment.y * cellSize + 2, cellSize - 4, cellSize - 4);
      ctx.shadowBlur = 0;
    });
  }, []);

  const handleGameOver = useCallback(() => {
    setGameOver(true);
    setHasStarted(false);
    setScore(currentScore => {
      if (currentScore > highScore) {
        setHighScore(currentScore);
        localStorage.setItem('snakeHighScore', currentScore.toString());
      }
      return currentScore;
    });
  }, [highScore]);

  const updateGame = useCallback(() => {
    const snake = snakeRef.current;
    directionRef.current = nextDirectionRef.current;
    const direction = directionRef.current;
    const food = foodRef.current;

    const head = snake[0];
    const newHead = {
      x: head.x + direction.x,
      y: head.y + direction.y,
    };

    // Check wall collision
    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
      handleGameOver();
      return;
    }

    // Check self collision
    if (snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
      handleGameOver();
      return;
    }

    const newSnake = [newHead, ...snake];

    // Check food collision
    if (newHead.x === food.x && newHead.y === food.y) {
      setScore(s => s + 10);
      foodRef.current = generateFood(newSnake);
    } else {
      newSnake.pop();
    }

    snakeRef.current = newSnake;
  }, [handleGameOver]);

  const gameLoop = useCallback((time: number) => {
    if (!hasStarted || isPaused || gameOver) {
      drawGame(); // Ensure it draws even when paused/game over
      requestRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    // Use a functional state update approach for score to avoid dependency issues in loop
    setScore(currentScore => {
      const currentSpeed = Math.max(30, BASE_SPEED - Math.floor(currentScore / 50) * 5);
      
      if (time - lastTickRef.current >= currentSpeed) {
        updateGame();
        lastTickRef.current = time;
      }
      return currentScore;
    });

    drawGame();
    requestRef.current = requestAnimationFrame(gameLoop);
  }, [hasStarted, isPaused, gameOver, updateGame, drawGame]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameLoop]);

  const resetGame = () => {
    snakeRef.current = INITIAL_SNAKE;
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;
    foodRef.current = generateFood(INITIAL_SNAKE);
    setScore(0);
    setGameOver(false);
    setHasStarted(true);
    setIsPaused(false);
    lastTickRef.current = performance.now();
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto">
      {/* Score Header */}
      <div className="flex justify-between w-full mb-6 px-4 py-3 bg-gray-900/80 backdrop-blur-md border border-cyan-500/50 rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.2)]">
        <div className="flex flex-col">
          <span className="text-xs text-cyan-400 uppercase tracking-widest font-digital text-xl">DATA_YIELD</span>
          <span className="text-6xl font-digital glitch-text text-white text-shadow-neon-cyan" data-text={score}>{score}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs text-fuchsia-400 uppercase tracking-widest font-digital text-xl flex items-center gap-1">
            <Trophy className="w-4 h-4" /> MAX_CAPACITY
          </span>
          <span className="text-6xl font-digital glitch-text text-white text-shadow-neon-fuchsia" data-text={highScore}>{highScore}</span>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative p-2 bg-gray-900/90 rounded-2xl border-2 border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.4)] w-full aspect-square max-w-[500px]">
        
        {/* Canvas */}
        <canvas
          ref={canvasRef}
          width={800}
          height={800}
          className="w-full h-full bg-black/50 rounded-xl block"
        />

        {/* Overlays */}
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-20">
            {gameOver ? (
              <div className="text-center animate-in fade-in zoom-in duration-300">
                <h2 className="text-5xl font-glitch text-red-500 mb-2 uppercase tracking-widest text-shadow-neon-red glitch-text" data-text="SYSTEM_FAILURE">SYSTEM_FAILURE</h2>
                <p className="text-cyan-300 mb-6 font-digital text-2xl">FINAL_YIELD: {score}</p>
                <button
                  onClick={resetGame}
                  className="flex items-center gap-2 mx-auto px-6 py-3 bg-cyan-900/50 border border-cyan-500 hover:bg-cyan-800 text-cyan-300 rounded-none font-digital text-2xl uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(34,211,238,0.5)] hover:shadow-[0_0_30px_rgba(34,211,238,0.8)]"
                >
                  <RotateCcw className="w-5 h-5" /> REBOOT_SEQUENCE
                </button>
              </div>
            ) : !hasStarted ? (
              <div className="text-center">
                <button
                  onClick={() => {
                    setHasStarted(true);
                    lastTickRef.current = performance.now();
                  }}
                  className="flex items-center gap-2 mx-auto px-8 py-4 bg-fuchsia-900/50 border border-fuchsia-500 hover:bg-fuchsia-800 text-fuchsia-300 rounded-none font-digital text-3xl uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(217,70,239,0.5)] hover:shadow-[0_0_30px_rgba(217,70,239,0.8)] animate-pulse"
                >
                  <Play className="w-6 h-6" /> INITIALIZE_LINK
                </button>
                <p className="mt-6 text-cyan-400 text-xl font-digital glitch-text" data-text="INPUT: [ARROWS] OR [W,A,S,D]">INPUT: [ARROWS] OR [W,A,S,D]</p>
              </div>
            ) : isPaused ? (
              <div className="text-center">
                <h2 className="text-5xl font-glitch text-cyan-400 mb-6 uppercase tracking-widest text-shadow-neon-cyan glitch-text" data-text="SUSPENDED_STATE">SUSPENDED_STATE</h2>
                <button
                  onClick={() => {
                    setIsPaused(false);
                    lastTickRef.current = performance.now();
                  }}
                  className="flex items-center gap-2 mx-auto px-6 py-3 bg-cyan-900/50 border border-cyan-500 hover:bg-cyan-800 text-cyan-300 rounded-none font-digital text-2xl uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(34,211,238,0.5)] hover:shadow-[0_0_30px_rgba(34,211,238,0.8)]"
                >
                  <Play className="w-5 h-5" /> RESUME_PROCESS
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
      
      {/* Mobile Controls */}
      <div className="grid grid-cols-3 gap-2 mt-8 md:hidden w-full max-w-[300px]">
        <div />
        <button onClick={() => handleKeyDown(new KeyboardEvent('keydown', { key: 'ArrowUp' }))} className="p-6 bg-gray-900/80 rounded-none border border-cyan-500/50 active:bg-cyan-900 active:border-cyan-400 flex justify-center shadow-[0_0_10px_rgba(34,211,238,0.2)]"><div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[20px] border-b-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]"></div></button>
        <div />
        <button onClick={() => handleKeyDown(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))} className="p-6 bg-gray-900/80 rounded-none border border-cyan-500/50 active:bg-cyan-900 active:border-cyan-400 flex justify-center shadow-[0_0_10px_rgba(34,211,238,0.2)]"><div className="w-0 h-0 border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent border-r-[20px] border-r-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]"></div></button>
        <button onClick={() => handleKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' }))} className="p-6 bg-gray-900/80 rounded-none border border-cyan-500/50 active:bg-cyan-900 active:border-cyan-400 flex justify-center shadow-[0_0_10px_rgba(34,211,238,0.2)]"><div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]"></div></button>
        <button onClick={() => handleKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }))} className="p-6 bg-gray-900/80 rounded-none border border-cyan-500/50 active:bg-cyan-900 active:border-cyan-400 flex justify-center shadow-[0_0_10px_rgba(34,211,238,0.2)]"><div className="w-0 h-0 border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent border-l-[20px] border-l-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]"></div></button>
      </div>
    </div>
  );
}
