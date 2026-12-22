import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface SportPlayFieldProps {
  sport: string;
}

interface TargetZone {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

type Difficulty = 'easy' | 'medium' | 'hard';

interface SportTargets {
  easy: TargetZone[];
  medium: TargetZone[];
  hard: TargetZone[];
}

const sportConfigs = {
  soccer: {
    name: "Soccer",
    ball: "⚽",
    color1: "#00B050",
    color2: "#3D5A47",
    field: "Penalty Kick - Aim for the goals!",
    targets: {
      easy: [
        { x: 70, y: 8, width: 25, height: 18, label: "🥅 Goal" },
      ],
      medium: [
        { x: 72, y: 8, width: 20, height: 15, label: "🥅 Top Corner" },
        { x: 73, y: 28, width: 18, height: 12, label: "🥅 Bottom Corner" },
      ],
      hard: [
        { x: 75, y: 5, width: 10, height: 10, label: "🥅 Top Left" },
        { x: 85, y: 5, width: 10, height: 10, label: "🥅 Top Right" },
        { x: 75, y: 25, width: 10, height: 8, label: "🥅 Bottom Left" },
        { x: 85, y: 25, width: 10, height: 8, label: "🥅 Bottom Right" },
      ],
    },
  },
  rugby: {
    name: "Rugby",
    ball: "🏉",
    color1: "#C55A11",
    color2: "#5A3520",
    field: "Rugby Field - Score a try!",
    targets: {
      easy: [
        { x: 5, y: 30, width: 12, height: 40, label: "Try Zone Left" },
        { x: 83, y: 30, width: 12, height: 40, label: "Try Zone Right" },
      ],
      medium: [
        { x: 5, y: 33, width: 10, height: 34, label: "Try Zone Left" },
        { x: 85, y: 33, width: 10, height: 34, label: "Try Zone Right" },
        { x: 45, y: 45, width: 10, height: 10, label: "Center" },
      ],
      hard: [
        { x: 5, y: 35, width: 10, height: 30, label: "Try Zone Left" },
        { x: 85, y: 35, width: 10, height: 30, label: "Try Zone Right" },
        { x: 30, y: 10, width: 8, height: 8, label: "Post 1" },
        { x: 62, y: 10, width: 8, height: 8, label: "Post 2" },
        { x: 46, y: 46, width: 8, height: 8, label: "Center" },
      ],
    },
  },
  cricket: {
    name: "Cricket",
    ball: "🏏",
    color1: "#8B4513",
    color2: "#4A3020",
    field: "Cricket Oval - Hit the stumps!",
    targets: {
      easy: [
        { x: 20, y: 43, width: 8, height: 14, label: "Stumps 1" },
        { x: 72, y: 43, width: 8, height: 14, label: "Stumps 2" },
      ],
      medium: [
        { x: 20, y: 44, width: 7, height: 12, label: "Stumps 1" },
        { x: 73, y: 44, width: 7, height: 12, label: "Stumps 2" },
        { x: 46, y: 20, width: 8, height: 12, label: "Stumps 3" },
      ],
      hard: [
        { x: 20, y: 45, width: 6, height: 10, label: "Stumps 1" },
        { x: 74, y: 45, width: 6, height: 10, label: "Stumps 2" },
        { x: 47, y: 20, width: 6, height: 10, label: "Stumps 3" },
        { x: 47, y: 70, width: 6, height: 10, label: "Stumps 4" },
        { x: 10, y: 47, width: 6, height: 6, label: "Boundary" },
      ],
    },
  },
  tennis: {
    name: "Tennis",
    ball: "🎾",
    color1: "#CCFF00",
    color2: "#5A6040",
    field: "Tennis Court - Score in opponent's court!",
    targets: {
      easy: [
        { x: 5, y: 20, width: 45, height: 25, label: "Left Service Box" },
        { x: 50, y: 55, width: 45, height: 25, label: "Right Service Box" },
      ],
      medium: [
        { x: 8, y: 23, width: 40, height: 22, label: "Left Service Box" },
        { x: 52, y: 55, width: 40, height: 22, label: "Right Service Box" },
        { x: 45, y: 45, width: 10, height: 10, label: "Center" },
      ],
      hard: [
        { x: 5, y: 25, width: 40, height: 20, label: "Left Service Box" },
        { x: 55, y: 55, width: 40, height: 20, label: "Right Service Box" },
        { x: 10, y: 10, width: 8, height: 8, label: "Corner 1" },
        { x: 82, y: 82, width: 8, height: 8, label: "Corner 2" },
        { x: 46, y: 46, width: 8, height: 8, label: "Center" },
      ],
    },
  },
  netball: {
    name: "Netball",
    ball: "🏐",
    color1: "#FF1493",
    color2: "#8B0A50",
    field: "Netball Court - Shoot into the goal!",
    targets: {
      easy: [
        { x: 5, y: 5, width: 15, height: 15, label: "🥅 Left Goal" },
        { x: 80, y: 5, width: 15, height: 15, label: "🥅 Right Goal" },
      ],
      medium: [
        { x: 7, y: 7, width: 12, height: 12, label: "🥅 Left Goal" },
        { x: 81, y: 7, width: 12, height: 12, label: "🥅 Right Goal" },
        { x: 44, y: 44, width: 12, height: 12, label: "Center Circle" },
      ],
      hard: [
        { x: 8, y: 8, width: 10, height: 10, label: "🥅 Left Goal" },
        { x: 82, y: 8, width: 10, height: 10, label: "🥅 Right Goal" },
        { x: 20, y: 35, width: 8, height: 8, label: "Left Shooting Circle" },
        { x: 72, y: 35, width: 8, height: 8, label: "Right Shooting Circle" },
        { x: 45, y: 45, width: 8, height: 8, label: "Center Circle" },
      ],
    },
  },
  indigenous: {
    name: "Indigenous Games",
    ball: "🥎",
    color1: "#FF6B35",
    color2: "#8B4726",
    field: "Traditional Playing Area - Hit the targets!",
    targets: {
      easy: [
        { x: 15, y: 15, width: 18, height: 18, label: "Target 1" },
        { x: 67, y: 67, width: 18, height: 18, label: "Target 2" },
      ],
      medium: [
        { x: 15, y: 15, width: 16, height: 16, label: "Target 1" },
        { x: 69, y: 15, width: 16, height: 16, label: "Target 2" },
        { x: 42, y: 42, width: 16, height: 16, label: "Center" },
      ],
      hard: [
        { x: 15, y: 15, width: 15, height: 15, label: "Target 1" },
        { x: 70, y: 15, width: 15, height: 15, label: "Target 2" },
        { x: 15, y: 70, width: 15, height: 15, label: "Target 3" },
        { x: 70, y: 70, width: 15, height: 15, label: "Target 4" },
        { x: 42, y: 42, width: 16, height: 16, label: "Center" },
      ],
    },
  },
};

export const SportPlayField = ({ sport }: SportPlayFieldProps) => {
  const config = sportConfigs[sport as keyof typeof sportConfigs] || sportConfigs.soccer;
  const ballRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [isDragging, setIsDragging] = useState(false);
  // Initialize ball position - at center spot for soccer, center for others
  const initialX = sport === 'soccer' ? window.innerWidth * 0.50 : 50;
  const initialY = sport === 'soccer' ? window.innerHeight * 0.50 : 50;
  const [position, setPosition] = useState({ x: initialX, y: initialY });
  const [velocity, setVelocity] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [score, setScore] = useState(0);
  const [celebration, setCelebration] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, time: 0 });
  const animationFrame = useRef<number | undefined>(undefined);
  const lastScoredZone = useRef<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Check if ball is in any target zone
  const checkScoring = (ballX: number, ballY: number) => {
    if (!containerRef.current) return;
    
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;
    
    // Convert ball position to percentage
    const ballXPercent = (ballX / containerWidth) * 100;
    const ballYPercent = (ballY / containerHeight) * 100;
    
    const currentTargets = config.targets[difficulty];
    
    for (const target of currentTargets) {
      const inZone = 
        ballXPercent >= target.x &&
        ballXPercent <= target.x + target.width &&
        ballYPercent >= target.y &&
        ballYPercent <= target.y + target.height;
      
      if (inZone && lastScoredZone.current !== target.label) {
        // Score! More points for harder difficulties
        const points = difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1;
        setScore((prev) => prev + points);
        setCelebration(true);
        lastScoredZone.current = target.label;
        toast.success(`🎉 GOAL! +${points} point${points > 1 ? 's' : ''}!`, {
          description: `Scored in ${target.label}!`,
          duration: 2000,
        });
        
        // Reset celebration after animation
        setTimeout(() => {
          setCelebration(false);
          lastScoredZone.current = null;
        }, 1000);
        
        break;
      }
    }
  };

  // Get ball position description for soccer
  const getBallPositionDescription = () => {
    if (!containerRef.current || sport !== 'soccer') return '';
    
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;
    
    const ballXPercent = (position.x / containerWidth) * 100;
    const ballYPercent = (position.y / containerHeight) * 100;
    
    // Corner kicks - all four corners with expanded detection
    // Top right corner
    if (ballXPercent > 85 && ballYPercent < 15) {
      return "🚩 Corner Kick";
    }
    
    // Top left corner
    if (ballXPercent < 15 && ballYPercent < 15) {
      return "🚩 Corner Kick";
    }
    
    // Bottom right corner - expanded detection
    if (ballXPercent > 85 && ballYPercent > 85) {
      return "🚩 Corner Kick";
    }
    
    // Bottom left corner - expanded detection
    if (ballXPercent < 15 && ballYPercent > 85) {
      return "🚩 Corner Kick";
    }
    
    // Right penalty spot (center of right goal area: 81.5%, 50%)
    if (Math.abs(ballXPercent - 81.5) < 4 && Math.abs(ballYPercent - 50) < 4) {
      return "🎯 Penalty Spot - Right Side";
    }
    
    // Left penalty spot (center of left goal area: 18.5%, 50%)
    if (Math.abs(ballXPercent - 18.5) < 4 && Math.abs(ballYPercent - 50) < 4) {
      return "🎯 Penalty Spot - Left Side";
    }
    
    // Center circle (around 50%, 50%)
    if (Math.abs(ballXPercent - 50) < 8 && Math.abs(ballYPercent - 50) < 12) {
      return "⚽ Center of Pitch - Where play begins!";
    }
    
    // Right goal area
    if (ballXPercent > 65 && ballXPercent < 98 && ballYPercent > 25 && ballYPercent < 75) {
      return "⚡ Right Goal Area";
    }
    
    // Left goal area
    if (ballXPercent > 2 && ballXPercent < 35 && ballYPercent > 25 && ballYPercent < 75) {
      return "⚡ Left Goal Area";
    }
    
    // Right half
    if (ballXPercent > 50) {
      return "➡️ Right Half of the Pitch";
    }
    
    // Left half
    if (ballXPercent < 50) {
      return "⬅️ Left Half of the Pitch";
    }
    
    return "⚽ On the Pitch";
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { 
      x: e.clientX - position.x, 
      y: e.clientY - position.y,
      time: Date.now()
    };
    setVelocity({ x: 0, y: 0 });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    if (!touch) return;
    dragStart.current = { 
      x: touch.clientX - position.x, 
      y: touch.clientY - position.y,
      time: Date.now()
    };
    setVelocity({ x: 0, y: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragStart.current.x;
      const newY = e.clientY - dragStart.current.y;
      setPosition({ x: newX, y: newY });
      checkScoring(newX, newY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
    if (!touch) return;
      const newX = touch.clientX - dragStart.current.x;
      const newY = touch.clientY - dragStart.current.y;
      setPosition({ x: newX, y: newY });
      checkScoring(newX, newY);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDragging) {
      const timeDiff = (Date.now() - dragStart.current.time) / 1000;
      const dx = (e.clientX - dragStart.current.x - position.x) / timeDiff;
      const dy = (e.clientY - dragStart.current.y - position.y) / timeDiff;
      setVelocity({ x: dx / 10, y: dy / 10 });
      setIsDragging(false);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (!isDragging && (Math.abs(velocity.x) > 0.1 || Math.abs(velocity.y) > 0.1)) {
      const animate = () => {
        setPosition((prev) => {
          let newX = prev.x + velocity.x;
          let newY = prev.y + velocity.y;
          let newVx = velocity.x;
          let newVy = velocity.y;

          // Bounce off walls
          const maxX = window.innerWidth - 100;
          const maxY = window.innerHeight - 100;

          if (newX <= 0 || newX >= maxX) {
            newVx = -newVx * 0.7;
            newX = newX <= 0 ? 0 : maxX;
          }
          if (newY <= 0 || newY >= maxY) {
            newVy = -newVy * 0.7;
            newY = newY <= 0 ? 0 : maxY;
          }

          // Apply friction
          newVx *= 0.98;
          newVy *= 0.98;

          setVelocity({ x: newVx, y: newVy });

          // Update rotation based on velocity
          setRotation((prev) => prev + Math.abs(newVx) + Math.abs(newVy));

          // Check for scoring
          checkScoring(newX, newY);

          return { x: newX, y: newY };
        });

        animationFrame.current = requestAnimationFrame(animate);
      };

      animationFrame.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [velocity, isDragging]);

  const resetGame = () => {
    setScore(0);
    // Position ball at center spot for soccer, center for others
    const initialPosition = sport === 'soccer' 
      ? { x: window.innerWidth * 0.50, y: window.innerHeight * 0.50 }
      : { x: 50, y: 50 };
    setPosition(initialPosition);
    setVelocity({ x: 0, y: 0 });
    setRotation(0);
    lastScoredZone.current = null;
    toast.info("Game reset!");
  };

  // Voice command functionality
  const moveBallToPosition = (x: number, y: number) => {
    setPosition({ x, y });
    setVelocity({ x: 0, y: 0 });
  };

  const startVoiceCommands = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error("Voice commands not supported in this browser");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => {
      setIsListening(true);
      toast.success("🎤 Voice commands active - Say 'penalty spot', 'corner kick', or 'center'");
    };

    recognitionRef.current.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
      
      if (transcript.includes('penalty spot') || transcript.includes('penalty')) {
        // Move to right penalty spot
        moveBallToPosition(window.innerWidth * 0.815, window.innerHeight * 0.50);
        toast.success("⚽ Moving to penalty spot!");
      } else if (transcript.includes('corner kick') || transcript.includes('corner')) {
        // Move to top right corner
        moveBallToPosition(window.innerWidth * 0.95, window.innerHeight * 0.05);
        toast.success("⚽ Moving to corner kick!");
      } else if (transcript.includes('center') || transcript.includes('centre')) {
        // Move to center
        moveBallToPosition(window.innerWidth * 0.50, window.innerHeight * 0.50);
        toast.success("⚽ Moving to center!");
      }
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error !== 'no-speech') {
        toast.error(`Voice command error: ${event.error}`);
      }
    };

    recognitionRef.current.onend = () => {
      if (isListening) {
        recognitionRef.current.start();
      }
    };

    recognitionRef.current.start();
  };

  const stopVoiceCommands = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      toast.info("🎤 Voice commands stopped");
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${config.color1} 0%, ${config.color2} 100%)`,
        backgroundImage: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 2px, transparent 2px)',
        backgroundSize: '20px 20px',
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Ball Position Commentary - For Soccer Only */}
      {sport === 'soccer' && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50">
          <div 
            className="px-6 py-3 rounded-xl text-center"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
            }}
          >
            <p className="text-sm font-bold text-white">
              {getBallPositionDescription()}
            </p>
          </div>
        </div>
      )}

      {/* Voice Commands Button - For Soccer Only */}
      {sport === 'soccer' && (
        <div className="absolute top-4 right-4 z-50">
          <Button
            onClick={isListening ? stopVoiceCommands : startVoiceCommands}
            variant={isListening ? "destructive" : "default"}
            size="sm"
            className="backdrop-blur-xs"
          >
            {isListening ? "🎤 Stop Voice" : "🎤 Voice Commands"}
          </Button>
        </div>
      )}

      {/* Title removed as requested */}

      {/* Soccer Field Dimensions Labels */}
      {sport === 'soccer' && (
        <>
          {/* Width dimension label - Bottom */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 flex items-center gap-2">
            <div className="w-20 h-0.5 bg-gray-800" />
            <div className="px-4 py-2 bg-gray-800 text-white font-bold text-sm rounded-lg shadow-lg">
              100-130 yds
            </div>
            <div className="w-20 h-0.5 bg-gray-800" />
          </div>

          {/* Length dimension label - Right side */}
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 flex flex-col items-center gap-2">
            <div className="w-0.5 h-16 bg-gray-800" />
            <div className="px-3 py-2 bg-gray-800 text-white font-bold text-sm rounded-lg shadow-lg" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
              50-100 yds
            </div>
            <div className="w-0.5 h-16 bg-gray-800" />
          </div>

          {/* Length dimension label - Left side */}
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 flex flex-col items-center gap-2">
            <div className="w-0.5 h-16 bg-gray-800" />
            <div className="px-3 py-2 bg-gray-800 text-white font-bold text-sm rounded-lg shadow-lg" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
              50-100 yds
            </div>
            <div className="w-0.5 h-16 bg-gray-800" />
          </div>
        </>
      )}

      {/* Soccer Field Elements (for soccer sport only) */}
      {sport === 'soccer' && (
        <>
          {/* Center Circle - At actual center of pitch */}
          <div 
            className="absolute border-4 border-white/80 rounded-full"
            style={{
              left: 'calc(50% - 8%)',
              top: 'calc(50% - 12%)',
              width: '16%',
              height: '24%',
            }}
          />
          
          {/* Center Spot - At actual center of pitch */}
          <div 
            className="absolute rounded-full bg-white"
            style={{
              left: 'calc(50% - 1.25%)',
              top: 'calc(50% - 2%)',
              width: '2.5%',
              height: '4%',
              boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 2px 4px rgba(0,0,0,0.2)',
            }}
          />
          
          {/* Halfway Line - At actual center of pitch */}
          <div 
            className="absolute bg-white/70"
            style={{
              left: '50%',
              top: '5%',
              width: '0.3%',
              height: '90%',
            }}
          />
          
          {/* Corner Arcs - Top Right */}
          <div 
            className="absolute border-4 border-white/70 rounded-full"
            style={{
              right: '1%',
              top: '3%',
              width: '8%',
              height: '12%',
              clipPath: 'polygon(0 100%, 100% 100%, 100% 0)',
            }}
          />
          
          {/* Corner Arcs - Bottom Right */}
          <div 
            className="absolute border-4 border-white/70 rounded-full"
            style={{
              right: '1%',
              bottom: '3%',
              width: '8%',
              height: '12%',
              clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
            }}
          />
          
          {/* Corner Arcs - Top Left */}
          <div 
            className="absolute border-4 border-white/70 rounded-full"
            style={{
              left: '2%',
              top: '3%',
              width: '8%',
              height: '12%',
              clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
            }}
          />
          
          {/* Corner Arcs - Bottom Left */}
          <div 
            className="absolute border-4 border-white/70 rounded-full"
            style={{
              left: '2%',
              bottom: '3%',
              width: '8%',
              height: '12%',
              clipPath: 'polygon(0 0, 100% 0, 0 100%)',
            }}
          />
          
          {/* RIGHT SIDE - Penalty Area */}
          <div 
            className="absolute border-4 border-white/70 rounded-xs"
            style={{
              left: '50%',
              top: '5%',
              width: '48%',
              height: '90%',
            }}
          />
          
          {/* RIGHT SIDE - Goal Area */}
          <div 
            className="absolute border-4 border-white/90 rounded-xs"
            style={{
              left: '65%',
              top: '25%',
              width: '33%',
              height: '50%',
            }}
          />
          
          {/* RIGHT SIDE - Penalty Spot - Center of goal area square */}
          <div 
            className="absolute rounded-full bg-white"
            style={{
              left: 'calc(65% + 16.5% - 1.25%)',
              top: 'calc(50% - 2%)',
              width: '2.5%',
              height: '4%',
              boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 2px 4px rgba(0,0,0,0.2)',
            }}
          />
          
          {/* RIGHT SIDE - Soccer Goal */}
          <div 
            className="absolute"
            style={{
              left: '91%',
              top: '18%',
              width: '8%',
              height: '64%',
              perspective: '1000px',
            }}
          >
            {/* Goal Frame - White Posts */}
            <div 
              className="absolute w-full h-full"
              style={{
                transform: 'rotateY(-15deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Left Post */}
              <div 
                className="absolute left-0 top-0 bottom-0"
                style={{
                  width: '8%',
                  background: 'linear-gradient(90deg, #f0f0f0 0%, #ffffff 50%, #e0e0e0 100%)',
                  boxShadow: '2px 0 8px rgba(0,0,0,0.3)',
                  borderRadius: '3px',
                }}
              />
              
              {/* Right Post */}
              <div 
                className="absolute right-0 top-0 bottom-0"
                style={{
                  width: '8%',
                  background: 'linear-gradient(90deg, #e0e0e0 0%, #ffffff 50%, #f0f0f0 100%)',
                  boxShadow: '-2px 0 8px rgba(0,0,0,0.3)',
                  borderRadius: '3px',
                }}
              />
              
              {/* Top Bar/Crossbar */}
              <div 
                className="absolute left-0 right-0 top-0"
                style={{
                  height: '4%',
                  background: 'linear-gradient(180deg, #f0f0f0 0%, #ffffff 50%, #e0e0e0 100%)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  borderRadius: '3px',
                }}
              />
              
              {/* Net Pattern */}
              <div 
                className="absolute inset-0"
                style={{
                  background: `
                    repeating-linear-gradient(
                      0deg,
                      transparent,
                      transparent 4%,
                      rgba(200, 200, 200, 0.6) 4%,
                      rgba(200, 200, 200, 0.6) 5%
                    ),
                    repeating-linear-gradient(
                      90deg,
                      transparent,
                      transparent 4%,
                      rgba(200, 200, 200, 0.6) 4%,
                      rgba(200, 200, 200, 0.6) 5%
                    )
                  `,
                  opacity: 0.8,
                  backdropFilter: 'blur(1px)',
                }}
              />
              
              {/* Net Shadow/Depth */}
              <div 
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.2) 100%)',
                  pointerEvents: 'none',
                }}
              />
            </div>
            
            {/* Goal Base Shadow */}
            <div 
              className="absolute bottom-0 left-0 right-0"
              style={{
                height: '10%',
                background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.3) 100%)',
                filter: 'blur(4px)',
              }}
            />
          </div>

          {/* LEFT SIDE - Penalty Area */}
          <div 
            className="absolute border-4 border-white/70 rounded-xs"
            style={{
              left: '2%',
              top: '5%',
              width: '48%',
              height: '90%',
            }}
          />
          
          {/* LEFT SIDE - Goal Area */}
          <div 
            className="absolute border-4 border-white/90 rounded-xs"
            style={{
              left: '2%',
              top: '25%',
              width: '33%',
              height: '50%',
            }}
          />
          
          {/* LEFT SIDE - Penalty Spot - Center of goal area square */}
          <div 
            className="absolute rounded-full bg-white"
            style={{
              left: 'calc(2% + 16.5% - 1.25%)',
              top: 'calc(50% - 2%)',
              width: '2.5%',
              height: '4%',
              boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 2px 4px rgba(0,0,0,0.2)',
            }}
          />
          
          {/* LEFT SIDE - Soccer Goal */}
          <div 
            className="absolute"
            style={{
              left: '1%',
              top: '18%',
              width: '8%',
              height: '64%',
              perspective: '1000px',
            }}
          >
            {/* Goal Frame - White Posts */}
            <div 
              className="absolute w-full h-full"
              style={{
                transform: 'rotateY(15deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Left Post */}
              <div 
                className="absolute left-0 top-0 bottom-0"
                style={{
                  width: '8%',
                  background: 'linear-gradient(90deg, #f0f0f0 0%, #ffffff 50%, #e0e0e0 100%)',
                  boxShadow: '2px 0 8px rgba(0,0,0,0.3)',
                  borderRadius: '3px',
                }}
              />
              
              {/* Right Post */}
              <div 
                className="absolute right-0 top-0 bottom-0"
                style={{
                  width: '8%',
                  background: 'linear-gradient(90deg, #e0e0e0 0%, #ffffff 50%, #f0f0f0 100%)',
                  boxShadow: '-2px 0 8px rgba(0,0,0,0.3)',
                  borderRadius: '3px',
                }}
              />
              
              {/* Top Bar/Crossbar */}
              <div 
                className="absolute left-0 right-0 top-0"
                style={{
                  height: '4%',
                  background: 'linear-gradient(180deg, #f0f0f0 0%, #ffffff 50%, #e0e0e0 100%)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  borderRadius: '3px',
                }}
              />
              
              {/* Net Pattern */}
              <div 
                className="absolute inset-0"
                style={{
                  background: `
                    repeating-linear-gradient(
                      0deg,
                      transparent,
                      transparent 4%,
                      rgba(200, 200, 200, 0.6) 4%,
                      rgba(200, 200, 200, 0.6) 5%
                    ),
                    repeating-linear-gradient(
                      90deg,
                      transparent,
                      transparent 4%,
                      rgba(200, 200, 200, 0.6) 4%,
                      rgba(200, 200, 200, 0.6) 5%
                    )
                  `,
                  opacity: 0.8,
                  backdropFilter: 'blur(1px)',
                }}
              />
              
              {/* Net Shadow/Depth */}
              <div 
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.2) 100%)',
                  pointerEvents: 'none',
                }}
              />
            </div>
            
            {/* Goal Base Shadow */}
            <div 
              className="absolute bottom-0 left-0 right-0"
              style={{
                height: '10%',
                background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.3) 100%)',
                filter: 'blur(4px)',
              }}
            />
          </div>
        </>
      )}

      {/* Target Zones - Hidden for Soccer */}
      {sport !== 'soccer' && config.targets[difficulty].map((target, index) => (
        <div
          key={index}
          className="absolute border-4 border-dashed rounded-lg transition-all duration-300"
          style={{
            left: `${target.x}%`,
            top: `${target.y}%`,
            width: `${target.width}%`,
            height: `${target.height}%`,
            borderColor: 'rgba(255, 255, 255, 0.6)',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(5px)',
          }}
        >
          <div 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none"
            style={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            {target.label}
          </div>
        </div>
      ))}
      {/* Large Sport Name in Background - Hidden for Soccer */}
      {sport !== 'soccer' && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none select-none z-0">
          <h1 
            className="text-6xl md:text-8xl font-bold mb-4"
            style={{ 
              color: config.color1,
              mixBlendMode: 'color-burn',
              fontFamily: 'Montserrat, sans-serif',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            {config.name}
          </h1>
        </div>
      )}

      {/* Ball */}
      <div
        ref={ballRef}
        className={`absolute cursor-grab active:cursor-grabbing select-none transition-all ${
          celebration ? 'animate-bounce' : ''
        }`}
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          width: '100px',
          height: '100px',
          fontSize: '80px',
          transform: `rotate(${rotation}deg)`,
          transition: isDragging ? 'none' : 'transform 0.1s',
          filter: celebration 
            ? 'drop-shadow(0 0 30px rgba(255, 215, 0, 0.8)) drop-shadow(0 10px 20px rgba(0,0,0,0.3))'
            : 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))',
          zIndex: 10,
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {config.ball}
      </div>

      {/* Instructions */}
      <div 
        className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg text-center z-50 max-w-md"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <p className="text-sm font-semibold text-gray-800">
          Drag the ball into the target zones to score points! 🎯
        </p>
      </div>
    </div>
  );
};
