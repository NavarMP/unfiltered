"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";

interface PremiumTitleProps {
  className?: string;
}

export function PremiumTitle({ className = "" }: PremiumTitleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);

  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  useEffect(() => {
    if (!textRef.current) return;

    const ctx = gsap.context(() => {
      const letters = textRef.current?.querySelectorAll(".letter") || [];
      
      gsap.set(letters, {
        opacity: 0,
        y: 50,
        rotateX: -90,
      });

      if (letters.length > 0) {
        gsap.to(letters, {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.8,
          stagger: 0.05,
          ease: "back.out(1.7)",
          delay: 1.5,
        });
      }

      gsap.to(".title-glow", {
        opacity: 0.4,
        scale: 1.1,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, textRef);

    return () => ctx.revert();
  }, []);

  const title = "EID MUBARAK";
  const letters = title.split("");

  return (
    <motion.div
      ref={containerRef}
      className={`relative ${className}`}
      style={{ y, opacity }}
    >
      <div className="title-glow absolute inset-0 bg-gradient-to-b from-yellow-500/30 via-transparent to-transparent blur-[80px] scale-150" />
      
      <div className="relative z-10 text-center" style={{ perspective: "1000px" }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mb-4"
        >
          {/* <span className="text-sm md:text-base tracking-[0.4em] uppercase text-yellow-400/80 font-light">
            ✦ Blessed Celebration ✦
          </span> */}
        </motion.div>

        <h1
          ref={textRef}
          className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[12rem] font-black tracking-tight leading-none"
          style={{
            fontFamily: "var(--font-playfair), serif",
            background: "linear-gradient(180deg, #fef9e7 0%, #d4af37 50%, #92400e 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textShadow: "none",
            filter: "drop-shadow(0 0 30px rgba(212,175,55,0.5))",
          }}
        >
          {letters.map((letter, i) => (
            <span key={i} className="letter inline-block">
              {letter === " " ? "\u00A0" : letter}
            </span>
          ))}
        </h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 1.2, duration: 1, ease: "easeOut" }}
          className="mt-6 mx-auto h-[2px] w-32 bg-gradient-to-r from-transparent via-yellow-500 to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          className="mt-8 text-lg md:text-xl lg:text-2xl text-yellow-100/70 max-w-2xl mx-auto px-6 font-light italic"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          May this blessed occasion fill your heart with joy, 
          <br className="hidden md:block" />
          your home with peace, and your life with prosperity.
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="mt-12 flex items-center justify-center gap-3"
      >
        <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-yellow-500/50" />
        <span className="text-yellow-500/60 text-sm tracking-[0.3em] uppercase">2026</span>
        <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-yellow-500/50" />
      </motion.div>
    </motion.div>
  );
}
