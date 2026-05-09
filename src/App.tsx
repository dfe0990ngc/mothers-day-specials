import { useState, useCallback } from 'react';
import { Heart, RotateCcw, Users, Trophy } from 'lucide-react';
import SpinWheel from './components/SpinWheel';
import NameSourcePanel from './components/NameSourcePanel';
import WinnerModal from './components/WinnerModal';

const TOTAL_WINNERS = 5;
const PRIZE_AMOUNT = '₱500';

function App() {
  const [names, setNames] = useState<string[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [currentWinner, setCurrentWinner] = useState<string | null>(null);
  const [panelVisible, setPanelVisible] = useState(true);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [winners, setWinners] = useState<string[]>([]);

  const handleSpinStart = useCallback(() => {
    if (names.length === 0) return;
    const pool = names.filter(n => !winners.includes(n));
    if (pool.length === 0) return;
    const idx = Math.floor(Math.random() * pool.length);
    // Map back to original index in names array
    const originalIdx = names.indexOf(pool[idx]);
    setWinnerIndex(originalIdx);
    setSpinning(true);
    setCurrentWinner(null);
  }, [names, winners]);

  const handleSpinEnd = useCallback((winnerName: string) => {
    setSpinning(false);
    setCurrentWinner(winnerName);
    setWinners(prev => [...prev, winnerName]);
  }, []);

  const handleCloseWinner = useCallback(() => {
    setCurrentWinner(null);
  }, []);

  const handleReset = useCallback(() => {
    setSpinning(false);
    setCurrentWinner(null);
    setWinnerIndex(null);
    setWinners([]);
  }, []);

  const allWinnersSelected = winners.length >= TOTAL_WINNERS;
  const remainingSpins = TOTAL_WINNERS - winners.length;
  const poolCount = names.filter(n => !winners.includes(n)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-pink-50/20 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-[#387ff1]/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-pink-200/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 left-1/4 w-72 h-72 bg-blue-200/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 pt-6 pb-2 px-4 text-center">
        <div className="inline-flex items-center gap-2 mb-2">
          <Heart size={18} className="text-pink-400 fill-pink-400" />
          <span className="text-xs font-semibold text-pink-400 uppercase tracking-widest">
            Mother's Day Special
          </span>
          <Heart size={18} className="text-pink-400 fill-pink-400" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gray-800 mb-1">
          Happy Mother's Day
        </h1>
        <p className="text-base text-gray-600 font-medium mb-1">
          to all our <span className="text-[#387ff1] font-semibold">On-the-Go Inahan</span>
        </p>
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f59e0b]/10 via-[#fbbf24]/15 to-[#f59e0b]/10 rounded-full px-4 py-1.5 mt-2">
          <Trophy size={16} className="text-[#f59e0b]" />
          <span className="text-sm font-semibold text-gray-700">
            {TOTAL_WINNERS} winners &middot; {PRIZE_AMOUNT} each
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex flex-col items-center px-4 pb-8">
        {/* Stats bar */}
        <div className="flex items-center gap-4 mb-4 text-sm mt-3">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Users size={14} className="text-[#387ff1]" />
            <span><strong className="text-gray-700">{names.length}</strong> entries</span>
          </div>
          {!allWinnersSelected && names.length > 0 && (
            <div className="flex items-center gap-1.5 text-gray-500">
              <span className="text-xs bg-[#387ff1]/10 text-[#387ff1] font-semibold px-2 py-0.5 rounded-full">
                {remainingSpins} spin{remainingSpins !== 1 ? 's' : ''} left
              </span>
            </div>
          )}
          {winners.length > 0 && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1 text-gray-400 hover:text-red-500 transition-colors"
              title="Reset all winners"
            >
              <RotateCcw size={12} />
              <span className="text-xs">Reset</span>
            </button>
          )}
        </div>

        {/* Wheel */}
        <SpinWheel
          names={names}
          spinning={spinning}
          onSpinStart={handleSpinStart}
          onSpinEnd={handleSpinEnd}
          winnerIndex={winnerIndex}
          disabled={allWinnersSelected || poolCount === 0}
        />

        {/* All winners selected message */}
        {allWinnersSelected && (
          <div className="mt-4 bg-gradient-to-r from-[#f59e0b]/10 via-[#fbbf24]/15 to-[#f59e0b]/10 rounded-2xl px-6 py-3 text-center">
            <p className="text-sm font-semibold text-gray-700">All {TOTAL_WINNERS} winners have been selected!</p>
          </div>
        )}

        {/* Winners list */}
        {winners.length > 0 && (
          <div className="mt-6 w-full max-w-md">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">
              Winners ({winners.length}/{TOTAL_WINNERS})
            </h3>
            <div className="space-y-2">
              {winners.map((name, i) => (
                <div
                  key={`${name}-${i}`}
                  className="flex items-center gap-3 bg-white/90 backdrop-blur-sm border border-gray-100 rounded-xl px-4 py-2.5 shadow-sm"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#f59e0b] to-[#fbbf24] flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {i + 1}
                  </div>
                  <span className="text-sm font-medium text-gray-700 flex-1">{name}</span>
                  <span className="text-xs font-semibold text-[#387ff1]">{PRIZE_AMOUNT}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Name Source Panel */}
      <NameSourcePanel
        names={names}
        onNamesChange={setNames}
        visible={panelVisible}
        onToggle={() => setPanelVisible(!panelVisible)}
      />

      {/* Winner Modal */}
      <WinnerModal
        winner={currentWinner}
        onClose={handleCloseWinner}
        winnerNumber={winners.length}
        totalWinners={TOTAL_WINNERS}
        prizeAmount={PRIZE_AMOUNT}
      />
    </div>
  );
}

export default App;
