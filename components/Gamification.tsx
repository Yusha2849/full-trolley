
import React, { useState, useEffect } from 'react';

interface GameProps {
  onReward: (points: number) => void;
}

const ITEMS = ['🍎', '🥛', '🍞', '🥑', '🥩', '🥦'];

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const Gamification: React.FC<GameProps> = ({ onReward }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [hasWon, setHasWon] = useState(false);
  const [hasPlayedToday, setHasPlayedToday] = useState(false);

  const initGame = () => {
    const deck: Card[] = [...ITEMS, ...ITEMS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({
        id: idx,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(deck);
    setIsPlaying(true);
    setTimeLeft(30);
    setHasWon(false);
    setFlippedIndices([]);
  };

  useEffect(() => {
    let timer: any;
    if (isPlaying && timeLeft > 0 && !hasWon) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && !hasWon) {
      setIsPlaying(false);
      setHasPlayedToday(true);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft, hasWon]);

  useEffect(() => {
    if (flippedIndices.length === 2) {
      const [first, second] = flippedIndices;
      if (cards[first].emoji === cards[second].emoji) {
        const newCards = [...cards];
        newCards[first].isMatched = true;
        newCards[second].isMatched = true;
        setCards(newCards);
        setFlippedIndices([]);
        
        if (newCards.every(c => c.isMatched)) {
          setHasWon(true);
          setIsPlaying(false);
          onReward(100);
          setHasPlayedToday(true);
        }
      } else {
        setTimeout(() => {
          const newCards = [...cards];
          newCards[first].isFlipped = false;
          newCards[second].isFlipped = false;
          setCards(newCards);
          setFlippedIndices([]);
        }, 800);
      }
    }
  }, [flippedIndices, cards, onReward]);

  const handleCardClick = (index: number) => {
    if (!isPlaying || flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);
    setFlippedIndices(prev => [...prev, index]);
  };

  return (
    <div className="gradient-orange p-8 rounded-[40px] text-white shadow-2xl overflow-hidden relative">
      <div className="relative z-10 text-center">
        <h2 className="text-3xl font-extrabold mb-2 italic tracking-tighter uppercase">MIX & MATCH</h2>
        <p className="mb-6 text-orange-100 font-bold text-xs uppercase tracking-widest">Find all pairs in 30 seconds for 100 points!</p>
        
        {!isPlaying && !hasPlayedToday && (
          <button 
            onClick={initGame}
            className="bg-white text-orange-600 px-10 py-4 rounded-full font-black text-sm tracking-widest hover:scale-105 transition-transform shadow-xl uppercase"
          >
            Start Challenge
          </button>
        )}

        {isPlaying && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl border border-white/20">
              <div>
                <p className="text-[8px] uppercase font-black text-orange-200 tracking-widest">Time Remaining</p>
                <p className={`text-2xl font-black ${timeLeft < 10 ? 'text-red-400 animate-pulse' : ''}`}>{timeLeft}s</p>
              </div>
              <div className="text-right">
                <p className="text-[8px] uppercase font-black text-orange-200 tracking-widest">Matches</p>
                <p className="text-2xl font-black">{cards.filter(c => c.isMatched).length / 2} / 6</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {cards.map((card, idx) => (
                <button
                  key={card.id}
                  onClick={() => handleCardClick(idx)}
                  className={`aspect-square rounded-2xl flex items-center justify-center text-3xl transition-all duration-300 transform ${card.isFlipped || card.isMatched ? 'bg-white rotate-y-180' : 'bg-orange-400/50 border-2 border-white/30 rotate-y-0 shadow-inner'}`}
                >
                  {(card.isFlipped || card.isMatched) ? card.emoji : '?'}
                </button>
              ))}
            </div>
          </div>
        )}

        {hasPlayedToday && (
          <div className="bg-white/10 p-8 rounded-[32px] border border-white/20 animate-in zoom-in duration-300">
            <p className="text-3xl font-black mb-2 uppercase tracking-tighter">{hasWon ? 'VICTORY! 🎉' : 'OUT OF TIME! ⏰'}</p>
            <p className="text-orange-50 font-bold text-sm">
              {hasWon ? "You've earned 100 points!" : "Almost had it! Try again tomorrow."}
            </p>
            <button onClick={() => setHasPlayedToday(false)} className="mt-6 text-[10px] font-black uppercase underline tracking-widest opacity-70">Close</button>
          </div>
        )}
      </div>

      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-orange-400/30 rounded-full blur-3xl"></div>
    </div>
  );
};

export default Gamification;
