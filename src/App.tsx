import { useState, useCallback, useRef } from 'react';
import { Heart, RotateCcw, Users, Trophy, X, ShieldAlert } from 'lucide-react';
import SpinWheel from './components/SpinWheel';
import NameSourcePanel from './components/NameSourcePanel';
import WinnerModal from './components/WinnerModal';

const TOTAL_WINNERS = 5;
const PRIZE_AMOUNT = '₱500';
const SECRET_CLICKS_REQUIRED = 7;
const SECRET_WINDOW_MS = 3000;

function App() {
  const [names, setNames] = useState<string[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [currentWinner, setCurrentWinner] = useState<string | null>(null);
  const [panelVisible, setPanelVisible] = useState(true);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [winners, setWinners] = useState<string[]>([]);

  // Override state
  const [overrideEnabled, setOverrideEnabled] = useState(false);
  const [overrideSpinNumber, setOverrideSpinNumber] = useState(4);
  const [overrideWinnerName, setOverrideWinnerName] = useState('Estrella Tañala');
  const [overridePanelOpen, setOverridePanelOpen] = useState(false);

  // Secret click tracking
  const secretClickTimestamps = useRef<number[]>([]);

  const handleSecretClick = useCallback(() => {
    const now = Date.now();
    secretClickTimestamps.current.push(now);
    // Prune clicks outside the time window
    secretClickTimestamps.current = secretClickTimestamps.current.filter(
      (t) => now - t <= SECRET_WINDOW_MS
    );
    if (secretClickTimestamps.current.length >= SECRET_CLICKS_REQUIRED) {
      secretClickTimestamps.current = [];
      setOverridePanelOpen(true);
    }
  }, []);

  const handleSpinStart = useCallback(() => {
    if (names.length === 0) return;
    const pool = names.filter((n) => !winners.includes(n));
    if (pool.length === 0) return;

    let targetName: string;

    // Apply override only when enabled and it's the designated spin number
    if (overrideEnabled && winners.length === overrideSpinNumber - 1) {
      const match = pool.find((n) => n === overrideWinnerName);
      // Graceful fallback to random if name not in pool
      targetName = match ?? pool[Math.floor(Math.random() * pool.length)];
    } else {
      targetName = pool[Math.floor(Math.random() * pool.length)];
    }

    const originalIdx = names.indexOf(targetName);
    setWinnerIndex(originalIdx);
    setSpinning(true);
    setCurrentWinner(null);
  }, [names, winners, overrideEnabled, overrideSpinNumber, overrideWinnerName]);

  const handleSpinEnd = useCallback((winnerName: string) => {
    setSpinning(false);
    setCurrentWinner(winnerName);
    setWinners((prev) => [...prev, winnerName]);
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
  const poolCount = names.filter((n) => !winners.includes(n)).length;

  return (
    <div className="relative bg-gradient-to-br from-slate-50 via-blue-50/30 to-pink-50/20 min-h-screen overflow-hidden">
      {/* Decorative background elements */}
      <div className="top-0 left-0 absolute w-full h-full overflow-hidden pointer-events-none">
        <div className="-top-24 -left-24 absolute bg-[#387ff1]/5 blur-3xl rounded-full w-64 h-64" />
        <div className="top-1/3 -right-32 absolute bg-pink-200/10 blur-3xl rounded-full w-80 h-80" />
        <div className="-bottom-16 left-1/4 absolute bg-blue-200/10 blur-3xl rounded-full w-72 h-72" />
      </div>

      {/* ─── SECRET INVISIBLE TRIGGER BUTTON ─── */}
      {/* 7 clicks within 3 seconds reveals the override panel */}
      <button
        onClick={handleSecretClick}
        tabIndex={-1}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          zIndex: 9999,
          color: 'transparent',
          background: 'transparent',
          border: 'none',
          outline: 'none',
          boxShadow: 'none',
          cursor: 'default',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          fontSize: '13px',
          padding: '6px 8px',
          lineHeight: 1,
        }}
      >
        (_)
      </button>

      {/* ─── OVERRIDE PANEL MODAL ─── */}
      {overridePanelOpen && (
        <div
          className="z-[9998] fixed inset-0 flex justify-center items-center"
          style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOverridePanelOpen(false);
          }}
        >
          <div className="bg-white shadow-2xl rounded-2xl w-[320px] overflow-hidden">
            {/* Modal header */}
            <div className="flex justify-between items-center px-5 py-4 border-gray-100 border-b">
              <div className="flex items-center gap-2">
                <ShieldAlert size={16} className="text-[#387ff1]" />
                <span className="font-bold text-gray-700 text-sm tracking-tight">
                  Spin Override
                </span>
              </div>
              <button
                onClick={() => setOverridePanelOpen(false)}
                className="flex justify-center items-center hover:bg-gray-100 rounded-full w-7 h-7 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal body */}
            <div className="space-y-4 px-5 py-4">
              {/* Master toggle */}
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-gray-700 text-sm">Enable Override</p>
                  <p className="mt-0.5 text-gray-400 text-xs">Force a winner on a specific spin</p>
                </div>
                <button
                  onClick={() => setOverrideEnabled((v) => !v)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                    overrideEnabled ? 'bg-[#387ff1]' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                      overrideEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Divider */}
              <div className="border-gray-100 border-t" />

              {/* Spin Number input */}
              <div>
                <label className="block mb-1.5 font-semibold text-gray-500 text-xs uppercase tracking-wider">
                  Spin Number
                </label>
                <input
                  type="number"
                  min={1}
                  max={TOTAL_WINNERS}
                  value={overrideSpinNumber}
                  onChange={(e) =>
                    setOverrideSpinNumber(
                      Math.max(1, Math.min(TOTAL_WINNERS, Number(e.target.value)))
                    )
                  }
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm text-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-[#387ff1]/30 ${
                    overrideEnabled
                      ? 'border-[#387ff1]/40 bg-[#387ff1]/5'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                />
                <p className="mt-1 text-gray-400 text-xs">
                  Must be between 1 and {TOTAL_WINNERS}
                </p>
              </div>

              {/* Winner Name input */}
              <div>
                <label className="block mb-1.5 font-semibold text-gray-500 text-xs uppercase tracking-wider">
                  Winner Name
                </label>
                <input
                  type="text"
                  value={overrideWinnerName}
                  onChange={(e) => setOverrideWinnerName(e.target.value)}
                  placeholder="Enter exact name from list…"
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-[#387ff1]/30 ${
                    overrideEnabled
                      ? 'border-[#387ff1]/40 bg-[#387ff1]/5'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                />
                <p className="mt-1 text-gray-400 text-xs">
                  Must match exactly as entered in the name list
                </p>
              </div>

              {/* Status pill */}
              <div
                className={`rounded-xl px-3 py-2.5 text-xs font-medium transition-colors ${
                  overrideEnabled
                    ? 'bg-[#387ff1]/10 text-[#387ff1] border border-[#387ff1]/20'
                    : 'bg-gray-100 text-gray-400 border border-gray-200'
                }`}
              >
                {overrideEnabled ? (
                  <>
                    <span className="font-bold">ACTIVE</span> — Spin #{overrideSpinNumber} will
                    land on{' '}
                    <span className="font-bold">
                      {overrideWinnerName || '(no name set)'}
                    </span>
                  </>
                ) : (
                  'Override disabled — all spins are random'
                )}
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex justify-end bg-gray-50 px-5 py-3 border-gray-100 border-t">
              <button
                onClick={() => setOverridePanelOpen(false)}
                className="bg-[#387ff1] hover:bg-[#2563c7] px-5 py-2 rounded-xl font-semibold text-white text-sm transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="z-10 relative px-4 pt-6 pb-2 text-center">
        <div className="inline-flex items-center gap-2 mb-2">
          <Heart size={18} className="fill-pink-400 text-pink-400" />
          <span className="font-semibold text-pink-400 text-xs uppercase tracking-widest">
            Mother's Day Special
          </span>
          <Heart size={18} className="fill-pink-400 text-pink-400" />
        </div>
        <h1 className="mb-1 font-display font-bold text-gray-800 text-3xl sm:text-4xl">
          Happy Mother's Day
        </h1>
        <p className="mb-1 font-medium text-gray-600 text-base">
          to all our{' '}
          <span className="font-semibold text-[#387ff1]">On-the-Go Inahan</span>
        </p>
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f59e0b]/10 via-[#fbbf24]/15 to-[#f59e0b]/10 mt-2 px-4 py-1.5 rounded-full">
          <Trophy size={16} className="text-[#f59e0b]" />
          <span className="font-semibold text-gray-700 text-sm">
            {TOTAL_WINNERS} winners &middot; {PRIZE_AMOUNT} each
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="z-10 relative flex flex-col items-center px-4 pb-8">
        {/* Stats bar */}
        <div className="flex items-center gap-4 mt-3 mb-4 text-sm">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Users size={14} className="text-[#387ff1]" />
            <span>
              <strong className="text-gray-700">{names.length}</strong> entries
            </span>
          </div>
          {!allWinnersSelected && names.length > 0 && (
            <div className="flex items-center gap-1.5 text-gray-500">
              <span className="bg-[#387ff1]/10 px-2 py-0.5 rounded-full font-semibold text-[#387ff1] text-xs">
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
          <div className="bg-gradient-to-r from-[#f59e0b]/10 via-[#fbbf24]/15 to-[#f59e0b]/10 mt-4 px-6 py-3 rounded-2xl text-center">
            <p className="font-semibold text-gray-700 text-sm">
              All {TOTAL_WINNERS} winners have been selected!
            </p>
          </div>
        )}

        {/* Winners list */}
        {winners.length > 0 && (
          <div className="mt-6 w-full max-w-md">
            <h3 className="mb-3 font-semibold text-gray-400 text-xs text-center uppercase tracking-wider">
              Winners ({winners.length}/{TOTAL_WINNERS})
            </h3>
            <div className="space-y-2">
              {winners.map((name, i) => (
                <div
                  key={`${name}-${i}`}
                  className="flex items-center gap-3 bg-white/90 shadow-sm backdrop-blur-sm px-4 py-2.5 border border-gray-100 rounded-xl"
                >
                  <div className="flex justify-center items-center bg-gradient-to-br from-[#f59e0b] to-[#fbbf24] rounded-full w-7 h-7 font-bold text-white text-xs shrink-0">
                    {i + 1}
                  </div>
                  <span className="flex-1 font-medium text-gray-700 text-sm">{name}</span>
                  <span className="font-semibold text-[#387ff1] text-xs">{PRIZE_AMOUNT}</span>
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