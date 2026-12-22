import { useState } from "react";
import { useAutoFlip } from "@/hooks/useAutoFlip";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import wildAnimalsChart from "@/assets/wild-animals-chart.jpg";
import domesticAnimalsCartoon from "@/assets/domestic-animals-cartoon.png";

interface FlipAnimalsCardProps {
  onCardClick: (cardName: string) => void;
  onRecordingClick: (cardName: string) => (e: React.MouseEvent) => Promise<void>;
  isRecording: boolean;
  selectedCardForTest: string | null;
  recordingTime: number;
}

const animalSides = ['Wild Animals', 'Domestic Animals'] as const;
type AnimalSide = typeof animalSides[number];

const animalData: Record<AnimalSide, { title: string; image: string; color: string; borderColor: string }> = {
  'Wild Animals': { title: 'Wild Animals', image: wildAnimalsChart, color: 'text-teal-600', borderColor: 'border-teal-600' },
  'Domestic Animals': { title: 'Domestic Animals', image: domesticAnimalsCartoon, color: 'text-orange-500', borderColor: 'border-orange-500' },
};

const FlipAnimalsCard = ({
  onCardClick,
  onRecordingClick,
  isRecording,
  selectedCardForTest,
  recordingTime
}: FlipAnimalsCardProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const currentSide = animalSides[currentIndex] ?? animalSides[0];
  const currentData = animalData[currentSide];

  const handleFlip = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isAnimating) return;
    
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % animalSides.length);
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 600);
  };

  const cardRef = useAutoFlip<HTMLDivElement>({
    onFlip: () => handleFlip(),
    enabled: !isRecording,
  });

  const handleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('.flip-indicator')) {
      return;
    }
    onCardClick(currentSide);
  };

  return (
    <Card 
      ref={cardRef}
      className={`bg-white p-4 w-80 min-h-[400px] border-4 border-dashed ${currentData.borderColor} shadow-lg transform rotate-1 hover:rotate-0 hover:scale-105 transition-all shrink-0 relative cursor-pointer overflow-hidden ${isAnimating ? 'animate-pulse' : ''}`}
      onClick={handleClick}
      style={{
        perspective: '1000px',
      }}
    >
      {/* Flip indicator */}
      <div 
        className={`flip-indicator absolute top-2 right-2 z-20 cursor-pointer p-1 rounded-full ${currentIndex === 0 ? 'bg-teal-100 hover:bg-teal-200' : 'bg-orange-100 hover:bg-orange-200'} transition-colors`}
        onClick={handleFlip}
        title="Tap to flip"
      >
        <RefreshCw 
          className={`h-5 w-5 ${currentIndex === 0 ? 'text-teal-500' : 'text-orange-500'} ${isAnimating ? 'animate-spin' : ''}`}
        />
      </div>

      {/* Side indicator dots */}
      <div className="absolute top-2 left-2 z-20 flex gap-1">
        {animalSides.map((_, index) => (
          <div 
            key={index}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentIndex 
                ? (index === 0 ? 'bg-teal-600' : 'bg-orange-500') + ' scale-125' 
                : 'bg-gray-300'
            }`}
          />
        ))}
      </div>

      <div 
        className="w-full h-full flex flex-col items-center justify-center"
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 0.6s',
          transform: isAnimating ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        <div 
          className="flex flex-col items-center justify-center p-2"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {currentSide === 'Domestic Animals' && (
            <h3 className={`text-xl font-bold ${currentData.color} mb-2 text-center`} style={{ fontFamily: '"Bungee Shade", cursive' }}>
              {currentData.title}
            </h3>
          )}
          <div className="flex-1 flex items-center justify-center">
            <img 
              src={currentData.image} 
              alt={currentData.title} 
              className="w-full h-auto max-h-80 object-contain rounded-lg"
            />
          </div>
        </div>

        {isRecording && (selectedCardForTest === "Wild Animals" || selectedCardForTest === "Domestic Animals") && (
          <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded-sm text-sm font-bold z-30">
            {recordingTime}s / 30s
          </div>
        )}
      </div>

      <Button
        onClick={onRecordingClick(currentSide)}
        className={`absolute bottom-2 left-2 ${isRecording && (selectedCardForTest === "Wild Animals" || selectedCardForTest === "Domestic Animals") ? 'bg-red-500 hover:bg-red-600' : 'bg-lime-500 hover:bg-lime-600'} text-white rounded-full p-2 shadow-lg z-10`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </Button>
    </Card>
  );
};

export default FlipAnimalsCard;
