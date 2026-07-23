import { useEffect, useRef, useCallback, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  hue: number;
}

const COLORS = [
  { hue: 200, sat: 100, light: 70 },  // azul claro
  { hue: 180, sat: 100, light: 75 },  // ciano
  { hue: 140, sat: 80, light: 70 },   // verde
  { hue: 220, sat: 100, light: 65 },  // azul escuro
  { hue: 160, sat: 90, light: 70 },   // verde água
];

export function CursorGlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -999, y: -999, prevX: -999, prevY: -999, isMoving: false, lastMoveTime: 0 });
  const timeRef = useRef(0);
  const trailRef = useRef<{ x: number; y: number }[]>([]);
  const inactivityTimeoutRef = useRef<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: -999, y: -999 });

  const spawnParticles = useCallback((x: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.3 + Math.random() * 1.5;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const hue = color.hue + (Math.random() - 0.5) * 15;
      
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 50 + Math.random() * 80,
        size: 2 + Math.random() * 4,
        color: `hsla(${hue}, ${color.sat}%, ${color.light}%, 1)`,
        hue,
      });
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener("resize", resize);

    const handleMouseMove = (e: MouseEvent) => {
      const { x, y } = mouseRef.current;
      const speed = Math.hypot(e.clientX - x, e.clientY - y);
      
      mouseRef.current.prevX = x;
      mouseRef.current.prevY = y;
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.isMoving = true;
      mouseRef.current.lastMoveTime = Date.now();

      // Atualizar state para o background interativo
      setMousePos({ x: e.clientX, y: e.clientY });

      // Limpar timeout de inatividade
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }

      // Mais partículas quando o mouse se move mais rápido
      const count = Math.min(Math.floor(speed / 2) + 2, 8);
      spawnParticles(e.clientX, e.clientY, count);

      // Adicionar ao trail
      trailRef.current.push({ x: e.clientX, y: e.clientY });
      if (trailRef.current.length > 20) {
        trailRef.current.shift();
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.x = -999;
      mouseRef.current.y = -999;
      mouseRef.current.isMoving = false;
      // Atualizar state para esconder o background interativo
      setMousePos({ x: -999, y: -999 });
      // Limpar todas as partículas quando o mouse sair
      particlesRef.current = [];
      trailRef.current = [];
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    // Detectar inatividade e limpar partículas
    setInterval(() => {
      if (!mouseRef.current.isMoving && Date.now() - mouseRef.current.lastMoveTime > 100) {
        particlesRef.current = [];
        trailRef.current = [];
      }
    }, 50);

    const animate = () => {
      timeRef.current++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const { x: mx, y: my, isMoving, lastMoveTime } = mouseRef.current;
      const timeSinceLastMove = Date.now() - lastMoveTime;
      const fadeOut = isMoving ? 1 : Math.max(0, 1 - timeSinceLastMove / 150);

      // Desenhar trail apenas se estiver se movendo ou com fade out
      if (mx > -100 && fadeOut > 0) {
        const trail = trailRef.current;
        for (let i = 0; i < trail.length; i++) {
          const progress = i / trail.length;
          const alpha = progress * 0.5 * fadeOut;
          const size = progress * 10;
          
          ctx.beginPath();
          ctx.arc(trail[i].x, trail[i].y, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 212, 255, ${alpha})`;
          ctx.fill();
        }

        // Brilho principal no cursor - efeito vagalume
        const gradient = ctx.createRadialGradient(mx, my, 0, mx, my, 150);
        gradient.addColorStop(0, `rgba(0, 255, 255, ${0.15 * fadeOut})`);
        gradient.addColorStop(0.2, `rgba(0, 212, 255, ${0.1 * fadeOut})`);
        gradient.addColorStop(0.5, `rgba(0, 168, 255, ${0.05 * fadeOut})`);
        gradient.addColorStop(1, "transparent");
        
        ctx.beginPath();
        ctx.arc(mx, my, 150, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Brilho central intenso
        const coreGradient = ctx.createRadialGradient(mx, my, 0, mx, my, 30);
        coreGradient.addColorStop(0, `rgba(255, 255, 255, ${0.3 * fadeOut})`);
        coreGradient.addColorStop(0.5, `rgba(0, 255, 255, ${0.15 * fadeOut})`);
        coreGradient.addColorStop(1, "transparent");
        
        ctx.beginPath();
        ctx.arc(mx, my, 30, 0, Math.PI * 2);
        ctx.fillStyle = coreGradient;
        ctx.fill();
      }

      // Atualizar e desenhar partículas
      // Se não está movendo, limpar todas as partículas imediatamente
      if (!mouseRef.current.isMoving) {
        particlesRef.current = [];
      } else {
        particlesRef.current = particlesRef.current.filter((p) => {
          p.life++;
          if (p.life >= p.maxLife) return false;

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.99;
          p.vy *= 0.99;
          p.vy -= 0.005;

          const lifeProgress = p.life / p.maxLife;
          const alpha = Math.sin(lifeProgress * Math.PI) * 0.9;
          const size = p.size * (1 - lifeProgress * 0.3);

          if (alpha < 0.01) return false;

          ctx.save();
          
          // Brilho externo intenso
          ctx.shadowColor = `hsla(${p.hue}, 100%, 75%, ${alpha})`;
          ctx.shadowBlur = 20;
          
          ctx.beginPath();
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
          ctx.fillStyle = p.color.replace("1)", `${alpha})`);
          ctx.fill();

          // Brilho interno branco
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
          ctx.fill();

          ctx.restore();
          return true;
        });
      }

      // Limitar número de partículas
      if (particlesRef.current.length > 250) {
        particlesRef.current = particlesRef.current.slice(-200);
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationId);
      if (inactivityTimeoutRef.current) {
        clearInterval(inactivityTimeoutRef.current);
      }
    };
  }, [spawnParticles]);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 9999,
        }}
        aria-hidden="true"
      />
      <div
        className="background-grid-interactive"
        style={{
          opacity: mousePos.x > -100 ? 0.6 : 0,
          background: `radial-gradient(circle at ${mousePos.x}px ${mousePos.y}px, rgba(0, 212, 255, 0.2) 0%, transparent 25%)`,
        }}
      />
    </>
  );
}
