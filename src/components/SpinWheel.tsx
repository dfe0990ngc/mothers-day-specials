import { useRef, useEffect, useCallback, useState } from 'react';

const SEGMENT_COLORS = [
  '#387ff1', '#f472b6', '#387ff1', '#f9a8d4',
  '#5a9aff', '#ec4899', '#2563c7', '#fbbf24',
  '#387ff1', '#f472b6', '#5a9aff', '#f9a8d4',
  '#2563c7', '#ec4899', '#387ff1', '#fbbf24',
  '#5a9aff', '#f472b6', '#2563c7', '#f9a8d4',
  '#387ff1', '#ec4899', '#5a9aff', '#fbbf24',
];

interface SpinWheelProps {
  names: string[];
  spinning: boolean;
  onSpinStart: () => void;
  onSpinEnd: (winner: string) => void;
  winnerIndex: number | null;
  disabled?: boolean;
}

export default function SpinWheel({ names, spinning, onSpinStart, onSpinEnd, winnerIndex, disabled }: SpinWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef<number>(0);
  const spinStartRef = useRef(0);
  const targetRotationRef = useRef(0);
  const durationRef = useRef(0);
  const [canvasSize, setCanvasSize] = useState(340);

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      if (w < 400) setCanvasSize(Math.min(w - 48, 320));
      else if (w < 640) setCanvasSize(360);
      else setCanvasSize(420);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const drawWheel = useCallback((rotation: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvasSize;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 8;
    const count = names.length;

    if (count === 0) {
      ctx.clearRect(0, 0, size, size);
      // Outer ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#e8f0fe';
      ctx.fill();
      ctx.strokeStyle = '#387ff1';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Center
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add names to spin!', cx, cy);
      return;
    }

    const sliceAngle = (Math.PI * 2) / count;

    ctx.clearRect(0, 0, size, size);

    // Draw outer glow
    const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius + 6);
    glowGrad.addColorStop(0, 'rgba(56, 127, 241, 0)');
    glowGrad.addColorStop(1, 'rgba(56, 127, 241, 0.15)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // Draw segments
    for (let i = 0; i < count; i++) {
      const startAngle = rotation + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();

      const colorIdx = i % SEGMENT_COLORS.length;
      ctx.fillStyle = SEGMENT_COLORS[colorIdx];
      ctx.fill();

      // Segment border
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Name text
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + sliceAngle / 2);

      const textDist = radius * 0.62;
      const name = names[i];
      const maxLen = count > 16 ? 8 : count > 10 ? 10 : 14;
      const displayName = name.length > maxLen ? name.slice(0, maxLen - 1) + '...' : name;

      const fontSize = count > 20 ? 9 : count > 14 ? 10 : count > 8 ? 12 : 14;
      ctx.font = `600 ${fontSize}px Inter, sans-serif`;
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 3;

      ctx.fillText(displayName, textDist, 0);
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Center circle
    const centerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
    centerGrad.addColorStop(0, '#ffffff');
    centerGrad.addColorStop(1, '#f0f4ff');
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = centerGrad;
    ctx.fill();
    ctx.strokeStyle = '#387ff1';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Center icon
    ctx.fillStyle = '#387ff1';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GO', cx, cy);

    // Pointer (top)
    ctx.beginPath();
    ctx.moveTo(cx, 2);
    ctx.lineTo(cx - 12, -14);
    ctx.lineTo(cx + 12, -14);
    ctx.closePath();
    // Fix: pointer should be at top of wheel
    ctx.save();
    ctx.translate(cx, 4);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-13, -18);
    ctx.lineTo(13, -18);
    ctx.closePath();
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }, [names, canvasSize]);

  // Animation loop
  useEffect(() => {
    if (!spinning) {
      drawWheel(rotationRef.current);
      return;
    }

    const count = names.length;
    if (count === 0) return;

    const sliceAngle = (Math.PI * 2) / count;
    const targetIdx = winnerIndex ?? Math.floor(Math.random() * count);

    // Calculate target rotation: multiple full spins + land on target
    // The pointer is at the top (angle = -PI/2 from right = 3PI/2)
    // We want the target segment's center to align with the pointer
    const targetSegmentCenter = targetIdx * sliceAngle + sliceAngle / 2;
    // Pointer is at top = -PI/2, so we need rotation such that the segment center is at -PI/2
    const fullSpins = 5 + Math.floor(Math.random() * 3); // 5-7 full spins
    const targetRot = rotationRef.current + fullSpins * Math.PI * 2 + (Math.PI * 2 - targetSegmentCenter - Math.PI / 2 - rotationRef.current % (Math.PI * 2)) + (Math.random() * sliceAngle * 0.6 - sliceAngle * 0.3);

    targetRotationRef.current = targetRot;
    spinStartRef.current = performance.now();
    durationRef.current = 4000 + Math.random() * 2000; // 4-6 seconds

    const animate = (now: number) => {
      const elapsed = now - spinStartRef.current;
      const progress = Math.min(elapsed / durationRef.current, 1);

      // Easing: cubic ease-out for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);

      const currentRotation = rotationRef.current + (targetRotationRef.current - rotationRef.current) * eased;

      drawWheel(currentRotation);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        rotationRef.current = targetRotationRef.current;
        onSpinEnd(names[targetIdx]);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [spinning, drawWheel, names, winnerIndex, onSpinEnd]);

  // Redraw on size or name changes
  useEffect(() => {
    if (!spinning) {
      drawWheel(rotationRef.current);
    }
  }, [drawWheel, spinning, names.length]);

  const handleSpin = () => {
    if (names.length === 0 || spinning || disabled) return;
    onSpinStart();
  };

  const isDisabled = spinning || names.length === 0 || disabled;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="wheel-shadow relative">
        <canvas
          ref={canvasRef}
          className={isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}
          onClick={handleSpin}
        />
      </div>
      <button
        onClick={handleSpin}
        disabled={isDisabled}
        className="spin-btn text-white font-bold text-lg px-10 py-3.5 rounded-full shadow-lg tracking-wide uppercase"
      >
        {spinning ? 'Spinning...' : disabled ? 'All Winners Selected' : names.length === 0 ? 'Add Names First' : 'Spin!'}
      </button>
    </div>
  );
}
