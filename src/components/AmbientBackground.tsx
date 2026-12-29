import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function AmbientBackground() {
  const prefersReducedMotion = useReducedMotion();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPointer({ x: nx, y: ny });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-[#0b0820] pointer-events-none"
    >
      {/* Subtle base vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(124,92,255,0.14),transparent_60%)]" />

      {/* Purple glow orb */}
      <motion.div
        className="absolute -top-[18%] -left-[18%] h-[62vw] w-[62vw] min-h-[340px] min-w-[340px] max-h-[680px] max-w-[680px] rounded-full opacity-55 blur-[95px]"
        style={{
          background: 'radial-gradient(circle, rgba(124,92,255,0.68) 0%, rgba(124,92,255,0.18) 55%, transparent 75%)',
          willChange: 'transform',
        }}
        animate={
          prefersReducedMotion
            ? { x: 0, y: 0 }
            : {
                x: [pointer.x * 18, 42 + pointer.x * 18, -18 + pointer.x * 18, pointer.x * 18],
                y: [pointer.y * 14, 28 + pointer.y * 14, 52 + pointer.y * 14, pointer.y * 14],
                scale: [1, 1.08, 0.96, 1],
              }
        }
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Wine pink glow orb */}
      <motion.div
        className="absolute top-[24%] -right-[20%] h-[58vw] w-[58vw] min-h-[320px] min-w-[320px] max-h-[620px] max-w-[620px] rounded-full opacity-45 blur-[100px]"
        style={{
          background: 'radial-gradient(circle, rgba(168,48,108,0.62) 0%, rgba(120,30,82,0.18) 55%, transparent 75%)',
          willChange: 'transform',
        }}
        animate={
          prefersReducedMotion
            ? { x: 0, y: 0 }
            : {
                x: [-pointer.x * 16, -38 - pointer.x * 16, 16 - pointer.x * 16, -pointer.x * 16],
                y: [-pointer.y * 12, -32 - pointer.y * 12, 24 - pointer.y * 12, -pointer.y * 12],
                scale: [1, 0.94, 1.07, 1],
              }
        }
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Teal glow orb */}
      <motion.div
        className="absolute -bottom-[20%] left-[8%] h-[56vw] w-[56vw] min-h-[300px] min-w-[300px] max-h-[580px] max-w-[580px] rounded-full opacity-42 blur-[95px]"
        style={{
          background: 'radial-gradient(circle, rgba(24,158,166,0.52) 0%, rgba(14,96,112,0.16) 55%, transparent 75%)',
          willChange: 'transform',
        }}
        animate={
          prefersReducedMotion
            ? { x: 0, y: 0 }
            : {
                x: [pointer.x * 14, 54 + pointer.x * 14, -22 + pointer.x * 14, pointer.x * 14],
                y: [-pointer.y * 10, -28 - pointer.y * 10, 12 - pointer.y * 10, -pointer.y * 10],
                scale: [1, 1.06, 0.95, 1],
              }
        }
        transition={{ duration: 29, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Ultra-subtle dot atmosphere */}
      <div className="ambient-grain absolute inset-0 opacity-[0.22]" />
    </div>
  );
}
