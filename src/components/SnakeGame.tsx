import React, { useState, useEffect, useCallback, useRef } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 }; // Moving UP
const GAME_SPEED = 120; // ms per tick

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  // Use a ref to keep track of the latest direction to prevent rapid double-turns
  const directionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setHasStarted(true);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted && !gameOver) {
        setIsPaused((prev) => !prev);
        return;
      }

      if (!hasStarted || gameOver || isPaused) return;

      const { x, y } = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted, gameOver, isPaused]);

  useEffect(() => {
    if (!hasStarted || gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (
          prevSnake.some(
            (segment) => segment.x === newHead.x && segment.y === newHead.y
          )
        ) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        setDirection(currentDir); // Sync state with ref
        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [hasStarted, gameOver, isPaused, food, generateFood, highScore]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto relative z-20">
      {/* Header / Scoreboard */}
      <div className="w-full flex justify-between items-end mb-6 px-4 border-b-4 border-[#ff00ff] pb-4">
        <div>
          <h1 className="text-4xl font-display font-black tracking-tighter uppercase text-[#00ffff] mb-1 glitch-text" data-text="SERPENT.EXE">
            SERPENT.EXE
          </h1>
          <p className="text-[#ff00ff] font-sans text-xl tracking-widest uppercase">
            INPUT: [W,A,S,D] OR [ARROWS]
          </p>
        </div>
        <div className="flex gap-6 text-right">
          <div className="flex flex-col">
            <span className="text-[#ff00ff] font-sans text-lg uppercase tracking-widest">DATA.COLLECTED</span>
            <span className="text-3xl font-display text-[#00ffff]">{score}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[#ff00ff] font-sans text-lg uppercase tracking-widest">MAX.DATA</span>
            <span className="text-3xl font-display text-[#00ffff]">{highScore}</span>
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative p-2 bg-[#050505] border-4 border-[#00ffff] shadow-[8px_8px_0px_#ff00ff]">
        <div 
          className="relative bg-[#050505] overflow-hidden"
          style={{
            width: 'min(80vw, 500px)',
            height: 'min(80vw, 500px)',
          }}
        >
          {/* Grid Background */}
          <div 
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)',
              backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
            }}
          />

          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`absolute ${
                  isHead ? 'bg-[#ff00ff] z-10' : 'bg-[#00ffff]'
                }`}
                style={{
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  left: `${(segment.x * 100) / GRID_SIZE}%`,
                  top: `${(segment.y * 100) / GRID_SIZE}%`,
                  border: '1px solid #050505'
                }}
              />
            );
          })}

          {/* Food */}
          <div
            className="absolute bg-[#ff00ff] animate-pulse"
            style={{
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
              left: `${(food.x * 100) / GRID_SIZE}%`,
              top: `${(food.y * 100) / GRID_SIZE}%`,
              border: '2px solid #00ffff'
            }}
          />

          {/* Overlays */}
          {(!hasStarted || gameOver || isPaused) && (
            <div className="absolute inset-0 bg-[#050505]/80 flex items-center justify-center z-20">
              <div className="text-center p-6 bg-[#050505] border-4 border-[#ff00ff] shadow-[8px_8px_0px_#00ffff]">
                {!hasStarted ? (
                  <>
                    <h2 className="text-2xl font-display text-[#00ffff] mb-4 glitch-text" data-text="AWAITING.INPUT">AWAITING.INPUT</h2>
                    <p className="text-[#ff00ff] font-sans text-xl mb-6">INITIATE SEQUENCE</p>
                    <button 
                      onClick={resetGame}
                      className="px-8 py-3 bg-[#00ffff] text-[#050505] font-display text-sm uppercase tracking-wider hover:bg-[#ff00ff] hover:text-[#050505] transition-none border-2 border-transparent hover:border-[#00ffff]"
                    >
                      EXECUTE
                    </button>
                  </>
                ) : gameOver ? (
                  <>
                    <h2 className="text-2xl font-display text-[#ff00ff] mb-4 glitch-text" data-text="CRITICAL.FAILURE">CRITICAL.FAILURE</h2>
                    <p className="text-[#00ffff] font-sans text-xl mb-6">DATA LOSS: {score}</p>
                    <button 
                      onClick={resetGame}
                      className="px-8 py-3 bg-[#ff00ff] text-[#050505] font-display text-sm uppercase tracking-wider hover:bg-[#00ffff] hover:text-[#050505] transition-none border-2 border-transparent hover:border-[#ff00ff]"
                    >
                      REBOOT
                    </button>
                  </>
                ) : isPaused ? (
                  <>
                    <h2 className="text-2xl font-display text-[#00ffff] mb-4 glitch-text" data-text="SYSTEM.HALTED">SYSTEM.HALTED</h2>
                    <p className="text-[#ff00ff] font-sans text-xl mb-6">AWAITING OVERRIDE</p>
                    <button 
                      onClick={() => setIsPaused(false)}
                      className="px-8 py-3 bg-[#00ffff] text-[#050505] font-display text-sm uppercase tracking-wider hover:bg-[#ff00ff] hover:text-[#050505] transition-none border-2 border-transparent hover:border-[#00ffff]"
                    >
                      RESUME
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
