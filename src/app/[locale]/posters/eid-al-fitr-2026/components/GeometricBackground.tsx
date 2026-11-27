"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  type: "star" | "crescent" | "diamond";
  duration: number;
  delay: number;
}

type GeometricBackgroundProps = {
  className?: string;
};

const PARTICLES: Particle[] = [
  { id: 0, x: 10, y: 15, size: 12, type: "star", duration: 15, delay: 2 },
  { id: 1, x: 25, y: 30, size: 18, type: "crescent", duration: 18, delay: 4 },
  { id: 2, x: 40, y: 8, size: 10, type: "diamond", duration: 12, delay: 1 },
  { id: 3, x: 55, y: 45, size: 22, type: "star", duration: 20, delay: 3 },
  { id: 4, x: 70, y: 20, size: 14, type: "crescent", duration: 16, delay: 5 },
  { id: 5, x: 85, y: 60, size: 16, type: "star", duration: 14, delay: 2 },
  { id: 6, x: 15, y: 70, size: 20, type: "diamond", duration: 18, delay: 4 },
  { id: 7, x: 30, y: 55, size: 11, type: "crescent", duration: 15, delay: 1 },
  { id: 8, x: 50, y: 75, size: 25, type: "star", duration: 22, delay: 3 },
  { id: 9, x: 65, y: 35, size: 13, type: "diamond", duration: 17, delay: 5 },
  { id: 10, x: 80, y: 85, size: 17, type: "crescent", duration: 19, delay: 2 },
  { id: 11, x: 5, y: 40, size: 19, type: "star", duration: 21, delay: 4 },
  { id: 12, x: 35, y: 90, size: 15, type: "diamond", duration: 16, delay: 1 },
  { id: 13, x: 60, y: 10, size: 21, type: "crescent", duration: 20, delay: 3 },
  { id: 14, x: 90, y: 50, size: 12, type: "star", duration: 14, delay: 5 },
  { id: 15, x: 20, y: 65, size: 23, type: "diamond", duration: 23, delay: 2 },
  { id: 16, x: 45, y: 25, size: 14, type: "crescent", duration: 18, delay: 4 },
  { id: 17, x: 75, y: 70, size: 16, type: "star", duration: 15, delay: 1 },
  { id: 18, x: 95, y: 15, size: 18, type: "diamond", duration: 17, delay: 3 },
  { id: 19, x: 8, y: 85, size: 20, type: "crescent", duration: 19, delay: 5 },
  { id: 20, x: 55, y: 55, size: 11, type: "star", duration: 13, delay: 2 },
  { id: 21, x: 38, y: 38, size: 24, type: "diamond", duration: 22, delay: 4 },
  { id: 22, x: 72, y: 92, size: 13, type: "crescent", duration: 16, delay: 1 },
  { id: 23, x: 48, y: 5, size: 17, type: "star", duration: 18, delay: 3 },
  { id: 24, x: 82, y: 42, size: 15, type: "diamond", duration: 20, delay: 5 },
];

export function GeometricBackground({ className = "" }: GeometricBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);

  const particles = PARTICLES;

  useEffect(() => {
    if (!particlesRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(".floating-particle", {
        y: "random(-100, 100)",
        x: "random(-50, 50)",
        rotation: "random(-180, 180)",
        duration: "random(8, 15)",
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: {
          amount: 5,
          from: "random",
        },
      });

      gsap.to(".gradient-orb", {
        x: "random(-80, 80)",
        y: "random(-80, 80)",
        duration: "random(12, 20)",
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 2,
      });
    }, particlesRef);

    return () => ctx.revert();
  }, []);

  const renderParticle = (particle: Particle) => {
    const baseClasses = "floating-particle absolute text-yellow-500/30 dark:text-yellow-400/20";
    
    if (particle.type === "star") {
      return (
        <div
          key={particle.id}
          className={baseClasses}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
          }}
        >
          <svg
            width={particle.size}
            height={particle.size}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
      );
    }

    if (particle.type === "crescent") {
      return (
        <div
          key={particle.id}
          className={baseClasses}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
          }}
        >
          <svg
            width={particle.size}
            height={particle.size}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]"
          >
            <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
          </svg>
        </div>
      );
    }

    return (
      <div
        key={particle.id}
        className={`${baseClasses} rotate-45`}
        style={{
          left: `${particle.x}%`,
          top: `${particle.y}%`,
          animationDelay: `${particle.delay}s`,
        }}
      >
        <div
          className="bg-yellow-500/20"
          style={{
            width: particle.size,
            height: particle.size,
            boxShadow: "0 0 20px rgba(212,175,55,0.3)",
          }}
        />
      </div>
    );
  };

  return (
    <div ref={containerRef} className={`absolute inset-0 overflow-hidden ${className}`}>
      <div ref={particlesRef} className="absolute inset-0">
        <div className="gradient-orb absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-emerald-900/40 via-emerald-800/20 to-transparent rounded-full blur-[120px]" />
        <div className="gradient-orb absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-to-tl from-yellow-700/30 via-yellow-600/15 to-transparent rounded-full blur-[100px]" />
        <div className="gradient-orb absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-emerald-950/50 via-yellow-800/20 to-emerald-900/40 rounded-full blur-[150px]" />
        
        {particles.map(renderParticle)}
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050505]/80" />
      
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4af37' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }} />
    </div>
  );
}
