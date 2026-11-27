"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AudioToggleProps {
  className?: string;
}

export function AudioToggle({ className = "" }: AudioToggleProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showLabel, setShowLabel] = useState(true);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.05;
    gainNode.connect(audioContext.destination);
    gainRef.current = gainNode;

    return () => {
      audioContext.close();
    };
  }, []);

  useEffect(() => {
    if (showLabel) {
      const timer = setTimeout(() => setShowLabel(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showLabel, isPlaying]);

  const toggleAudio = async () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <AnimatePresence>
        {showLabel && !isPlaying && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute right-full mr-4 top-1/2 -translate-y-1/2 whitespace-nowrap"
          >
            <span className="px-4 py-2 bg-black/60 backdrop-blur-md rounded-full text-sm text-yellow-100/80 border border-yellow-500/20">
              Enable Audio
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={toggleAudio}
        onMouseEnter={() => setShowLabel(true)}
        onMouseLeave={() => !isPlaying && setShowLabel(false)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-500 ${
          isPlaying
            ? "bg-gradient-to-br from-yellow-500 to-amber-600 shadow-[0_0_30px_rgba(212,175,55,0.5)]"
            : "bg-black/40 backdrop-blur-md border border-yellow-500/30 hover:border-yellow-500/60"
        }`}
      >
        <div className="relative">
          {isPlaying ? (
            <svg
              className="w-6 h-6 text-black"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
          ) : (
            <svg
              className="w-6 h-6 text-yellow-400"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
          )}
        </div>

        {isPlaying && (
          <div className="absolute inset-0 rounded-full">
            <motion.div
              animate={{
                scale: [1, 1.4, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full bg-yellow-400/30"
            />
          </div>
        )}
      </motion.button>
    </div>
  );
}
