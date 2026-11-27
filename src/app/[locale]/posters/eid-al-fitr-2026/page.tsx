"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import Link from "next/link";
import { ArabicTypography } from "./components/ArabicTypography";
import { GeometricBackground } from "./components/GeometricBackground";
import { AudioToggle } from "./components/AudioToggle";
import { PremiumTitle } from "./components/PremiumTitle";

export default function EidMubarakPoster() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll();

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.8, 0.6]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;

      const xPos = (clientX / innerWidth - 0.5) * 20;
      const yPos = (clientY / innerHeight - 0.5) * 20;

      mouseRef.current = { x: xPos, y: yPos };

      gsap.to(".parallax-layer", {
        x: xPos * 0.5,
        y: yPos * 0.5,
        duration: 1,
        ease: "power2.out",
      });

      gsap.to(".tilt-container", {
        rotateY: xPos,
        rotateX: -yPos,
        duration: 0.8,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    const ctx = gsap.context(() => {
      gsap.from(".content-fade-in", {
        opacity: 0,
        y: 100,
        duration: 1.5,
        stagger: 0.2,
        ease: "power3.out",
        delay: 0.5,
      });

      gsap.to(".pulse-glow", {
        boxShadow: "0 0 60px rgba(212,175,55,0.4)",
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-[#050505]"
    >
      <GeometricBackground />

      <motion.div
        className="absolute inset-0 z-10"
        style={{ y: bgY, opacity: bgOpacity }}
      >
        <div className="tilt-container h-full flex flex-col items-center justify-center px-4 py-20 preserve-3d">
          <div className="parallax-layer max-w-7xl w-full mx-auto flex flex-col items-center">
            <ArabicTypography className="w-full max-w-4xl mb-8" />

            <div className="content-fade-in">
              <PremiumTitle className="mb-8" />
            </div>

            <motion.div
              className="content-fade-in mt-12 flex flex-col sm:flex-row items-center gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
            >
              <div className="pulse-glow rounded-full bg-gradient-to-r from-emerald-900/60 via-emerald-800/40 to-emerald-900/60 border border-emerald-500/30 px-8 py-4">
                <p className="text-yellow-100/80 text-center text-sm md:text-base font-light">
                  🌙 Wishing you peace, prosperity, and abundant blessings 🌙
                </p>
              </div>
            </motion.div>

            <motion.div
              className="content-fade-in mt-16 flex items-center gap-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 3 }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/posters"
                  className="group flex items-center gap-3 px-6 py-3 bg-black/40 backdrop-blur-md rounded-full border border-yellow-500/30 hover:border-yellow-500/60 transition-all duration-300"
                >
                  <svg
                    className="w-5 h-5 text-yellow-400 group-hover:-translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  <span className="text-yellow-100/80 text-sm">Back to Gallery</span>
                </Link>
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group flex items-center gap-3 px-6 py-3 bg-black/40 backdrop-blur-md rounded-full border border-emerald-500/30 hover:border-emerald-500/60 transition-all duration-300"
              >
                <svg
                  className="w-5 h-5 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                <span className="text-emerald-100/80 text-sm">Save Poster</span>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <AudioToggle className="fixed bottom-8 right-8 z-50" />

      <motion.div
        className="fixed bottom-8 left-8 z-50"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 2 }}
      >
        <div className="flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-white/10">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-white/60 text-xs">Interactive Experience</span>
        </div>
      </motion.div>

      <div className="fixed inset-0 pointer-events-none z-20">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-yellow-500/20 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-yellow-500/20 to-transparent" />
        <div className="absolute left-0 top-0 w-[1px] h-full bg-gradient-to-b from-transparent via-yellow-500/20 to-transparent" />
        <div className="absolute right-0 top-0 w-[1px] h-full bg-gradient-to-b from-transparent via-yellow-500/20 to-transparent" />
      </div>

      <AnimatePresence>
        <motion.div
          className="fixed inset-0 bg-[#050505] z-[100] flex items-center justify-center"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 1.5, delay: 1 }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 mx-auto mb-4"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-full h-full text-yellow-500"
              >
                <path
                  d="M12 2L14.09 8.26L22 9.27L17 14.14L18.18 22.02L12 18.77L5.82 22.02L7 14.14L2 9.27L9.91 8.26L12 2Z"
                  fill="currentColor"
                />
              </svg>
            </motion.div>
            <p className="text-yellow-100/80 text-sm tracking-[0.3em] uppercase">Loading Experience</p>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
