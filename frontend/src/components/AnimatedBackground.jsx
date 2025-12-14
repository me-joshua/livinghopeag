import React, { useEffect, useRef } from 'react';

const AnimatedBackground = () => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let time = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Create flowing wave patterns
    const drawWave = (offset, amplitude, frequency, color, opacity) => {
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);

      for (let x = 0; x < canvas.width; x++) {
        const y = Math.sin((x * frequency) + offset) * amplitude + canvas.height / 2;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(canvas.width, canvas.height);
      ctx.lineTo(0, canvas.height);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, color + opacity);
      gradient.addColorStop(1, color + '00');
      ctx.fillStyle = gradient;
      ctx.fill();
    };

    // Create morphing circles
    const drawMorphingCircles = (time) => {
      const circles = [
        { x: 0.2, y: 0.3, size: 200, color: 'rgba(59, 130, 246, 0.03)' },
        { x: 0.8, y: 0.7, size: 250, color: 'rgba(139, 92, 246, 0.03)' },
        { x: 0.5, y: 0.5, size: 180, color: 'rgba(6, 182, 212, 0.02)' },
        { x: 0.1, y: 0.8, size: 220, color: 'rgba(16, 185, 129, 0.02)' }
      ];

      circles.forEach((circle, i) => {
        const offset = time * 0.0005 + i * Math.PI / 2;
        const x = canvas.width * circle.x + Math.cos(offset) * 50;
        const y = canvas.height * circle.y + Math.sin(offset) * 50;
        const size = circle.size + Math.sin(time * 0.001 + i) * 30;

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
        gradient.addColorStop(0, circle.color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    // Create floating particles
    const particles = Array.from({ length: 30 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.3 + 0.1
    }));

    const drawParticles = () => {
      particles.forEach(particle => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        // Wrap around screen
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        ctx.fillStyle = `rgba(100, 116, 139, ${particle.opacity})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    // Create geometric grid pattern
    const drawGeometricPattern = (time) => {
      const gridSize = 80;
      const cols = Math.ceil(canvas.width / gridSize);
      const rows = Math.ceil(canvas.height / gridSize);

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * gridSize;
          const y = j * gridSize;
          const offset = (i + j + time * 0.001) * 0.5;
          const rotation = Math.sin(offset) * Math.PI / 4;
          const scale = 0.5 + Math.sin(offset) * 0.3;

          ctx.save();
          ctx.translate(x + gridSize / 2, y + gridSize / 2);
          ctx.rotate(rotation);
          ctx.scale(scale, scale);

          // Draw diamond shape
          ctx.strokeStyle = `rgba(59, 130, 246, 0.02)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -15);
          ctx.lineTo(15, 0);
          ctx.lineTo(0, 15);
          ctx.lineTo(-15, 0);
          ctx.closePath();
          ctx.stroke();

          ctx.restore();
        }
      }
    };

    const animate = () => {
      // Clear canvas with slight trail effect for smooth animations
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      time++;

      // Draw geometric pattern (subtle)
      drawGeometricPattern(time);

      // Draw morphing circles
      drawMorphingCircles(time);

      // Draw flowing waves
      drawWave(time * 0.02, 30, 0.005, 'rgba(59, 130, 246, ', '0.05)');
      drawWave(time * 0.015 + 2, 40, 0.004, 'rgba(139, 92, 246, ', '0.04)');
      drawWave(time * 0.01 + 4, 35, 0.006, 'rgba(6, 182, 212, ', '0.03)');

      // Draw particles
      drawParticles();

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <>
      {/* Canvas for animated effects */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
          background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 50%, #fce7f3 100%)'
        }}
      />
      
      {/* Additional CSS-based animated gradients */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
          background: 'radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)',
          animation: 'pulse 15s ease-in-out infinite'
        }}
      />

      {/* Animated overlay patterns */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
          backgroundImage: `
            linear-gradient(30deg, rgba(59, 130, 246, 0.02) 12%, transparent 12.5%, transparent 87%, rgba(59, 130, 246, 0.02) 87.5%),
            linear-gradient(150deg, rgba(139, 92, 246, 0.02) 12%, transparent 12.5%, transparent 87%, rgba(139, 92, 246, 0.02) 87.5%)
          `,
          backgroundSize: '80px 140px',
          animation: 'movePattern 20s linear infinite'
        }}
      />

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes movePattern {
          0% {
            background-position: 0 0;
          }
          100% {
            background-position: 80px 140px;
          }
        }
      `}</style>
    </>
  );
};

export default AnimatedBackground;
