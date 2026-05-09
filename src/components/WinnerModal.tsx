import { useEffect, useState, useMemo } from 'react';
import { Heart, Award, X } from 'lucide-react';

interface WinnerModalProps {
  winner: string | null;
  onClose: () => void;
  winnerNumber: number;
  totalWinners: number;
  prizeAmount: string;
}

export default function WinnerModal({ winner, onClose, winnerNumber, totalWinners, prizeAmount }: WinnerModalProps) {
  const [visible, setVisible] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number; delay: number }[]>([]);

  useEffect(() => {
    if (winner) {
      setVisible(true);
      setHearts(
        Array.from({ length: 12 }, (_, i) => ({
          id: i,
          x: Math.random() * 100,
          delay: Math.random() * 1.5,
        }))
      );
    } else {
      setVisible(false);
    }
  }, [winner]);

  const confettiPieces = useMemo(() => {
    if (!winner) return [];
    const colors = ['#387ff1', '#f472b6', '#f59e0b', '#5a9aff', '#ec4899', '#fbbf24'];
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: colors[i % colors.length],
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 3,
      size: 6 + Math.random() * 8,
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
    }));
  }, [winner]);

  if (!visible || !winner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Confetti */}
      {confettiPieces.map(piece => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            width: piece.shape === 'circle' ? piece.size : piece.size * 0.4,
            height: piece.size,
            borderRadius: piece.shape === 'circle' ? '50%' : '2px',
          }}
        />
      ))}

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative animate-winner-entrance">
        {/* Floating hearts */}
        {hearts.map(h => (
          <div
            key={h.id}
            className="heart-particle"
            style={{
              left: `${h.x}%`,
              bottom: '10%',
              animationDelay: `${h.delay}s`,
            }}
          >
            <Heart size={16 + Math.random() * 12} fill="currentColor" />
          </div>
        ))}

        <div className="relative bg-white rounded-3xl shadow-2xl p-8 sm:p-10 max-w-sm w-full text-center overflow-hidden">
          {/* Decorative top bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#387ff1] via-[#f472b6] to-[#f59e0b]" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>

          {/* Trophy icon */}
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-gradient-to-br from-[#f59e0b] to-[#fbbf24] flex items-center justify-center shadow-lg">
            <Award size={32} className="text-white" />
          </div>

          {/* Winner number badge */}
          <div className="inline-flex items-center gap-1 bg-[#387ff1]/10 rounded-full px-3 py-1 mb-3">
            <span className="text-xs font-bold text-[#387ff1]">
              Winner {winnerNumber} of {totalWinners}
            </span>
          </div>

          {/* Label */}
          <p className="text-sm font-semibold text-[#f472b6] uppercase tracking-widest mb-2">
            Happy Mother's Day!
          </p>

          {/* Winner title */}
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-800 mb-4">
            Congratulations!
          </h2>

          {/* Winner name */}
          <div className="bg-gradient-to-r from-[#387ff1]/5 via-[#387ff1]/10 to-[#387ff1]/5 rounded-2xl py-5 px-4 mb-3">
            <p className="animate-shimmer text-2xl sm:text-3xl font-bold font-display">
              {winner}
            </p>
          </div>

          {/* Prize amount */}
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#f59e0b]/10 via-[#fbbf24]/15 to-[#f59e0b]/10 rounded-full px-4 py-1.5 mb-4">
            <span className="text-lg font-bold text-[#d97706]">{prizeAmount}</span>
          </div>

          {/* Message */}
          <p className="text-gray-500 text-sm mb-6">
            You are our lucky winner! Thank you for being part of our On-the-Go Inahan celebration.
          </p>

          {/* Close button */}
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#387ff1] to-[#2563c7] text-white font-semibold text-sm hover:shadow-lg transition-shadow"
          >
            {winnerNumber < totalWinners ? 'Spin for Next Winner' : 'All Winners Selected!'}
          </button>
        </div>
      </div>
    </div>
  );
}
