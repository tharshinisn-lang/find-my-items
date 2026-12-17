import { useEffect, useRef } from 'react';

const SUCCESS_CONFETTI_COLORS = [
  '#38BDF8',
  '#7DD3FC',
  '#BAE6FD',
  '#E0F2FE',
  '#FFFFFF',
  '#0EA5E9',
];

function createParticles(width, height, count = 150) {
  return Array.from({ length: count }, (_, idx) => {
    const isBurst = idx < 75;
    return {
      x: isBurst ? width * 0.5 + (Math.random() - 0.5) * 160 : Math.random() * width,
      y: isBurst
        ? height * 0.3 + (Math.random() - 0.5) * 70
        : -20 - Math.random() * height * 0.55,
      vx: isBurst ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 2.2,
      vy: isBurst ? -Math.random() * 9.5 - 2 : Math.random() * 3.1 + 2.1,
      size: Math.random() * 8 + 5,
      color: SUCCESS_CONFETTI_COLORS[idx % SUCCESS_CONFETTI_COLORS.length],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.16,
      shape: idx % 3 === 0 ? 'circle' : 'rect',
      opacity: 1,
    };
  });
}

/**
 * Sky-blue and white HTML5 canvas confetti celebration for Page 3.
 */
export default function ConfettiCanvas({ burstKey = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = createParticles(width, height);
    let frameId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let activeCount = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.105;
        p.vx *= 0.992;
        p.rotation += p.rotationSpeed;

        if (p.y > height + 30) {
          p.opacity = Math.max(0, p.opacity - 0.045);
        }

        if (p.opacity > 0.02) {
          activeCount += 1;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
          }
          ctx.restore();
        }
      }

      if (activeCount > 0) {
        frameId = window.requestAnimationFrame(render);
      }
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [burstKey]);

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
