"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedText from "../ui/AnimatedText";
import CinematicTypewriter from "../ui/CinematicTypewriter";

interface HouseSceneProps {
  onNext: () => void;
  setSymbol: (symbol: string) => void;
  isAccelerated: boolean;
}

const lines = [
  { text: "the elevator stopped between floors.", symbol: "elevator", isParagraph: false },
  { text: "the room remembered your footsteps.", symbol: "floorplan", isParagraph: false },
  { text: "the lights stayed on after you left.", symbol: "bulb", isParagraph: false },
  { 
    text: "the house remained quiet. we wrote letters we never sent, and left drawers slightly open to prove we had been there. the grandfather clock clicked in the hall, counting the minutes since the phone lines went silent. we left the porch lights burning, expecting your return. but the rooms remembered only your footsteps.", 
    symbol: "letter", 
    isParagraph: true 
  },
];

export default function HouseScene({ onNext, setSymbol, isAccelerated }: HouseSceneProps) {
  const [step, setStep] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  useEffect(() => {
    setSymbol(lines[step].symbol);
    // If it's a paragraph, wait for typewriter complete. If single sentence, it's immediately complete for keypress progression.
    if (!lines[step].isParagraph) {
      setIsTypingComplete(true);
    } else {
      setIsTypingComplete(false);
    }
  }, [step, setSymbol]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && isTypingComplete) {
        if (e.repeat) return; // Prevent multiple skips on hold
        if (step < lines.length - 1) {
          setStep((s) => s + 1);
        } else {
          onNext();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, isTypingComplete, onNext]);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.5 } }}
    >
      <div className="w-full max-w-md flex flex-col items-center justify-center text-center px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, filter: "blur(4px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(4px)", transition: { duration: isAccelerated ? 0.15 : 0.3 } }}
            transition={{ duration: isAccelerated ? 0.3 : 0.8, ease: "easeInOut" }}
            className="flex items-center justify-center"
          >
            {lines[step].isParagraph ? (
              <CinematicTypewriter
                text={lines[step].text}
                isAccelerated={isAccelerated}
                onComplete={() => setIsTypingComplete(true)}
                className="text-[13px] sm:text-[15px] tracking-wider text-text-secondary leading-relaxed max-w-sm text-justify block font-serif"
              />
            ) : (
              <AnimatedText
                text={lines[step].text}
                isAccelerated={isAccelerated}
                className="text-sm sm:text-base tracking-wider text-text-primary"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isTypingComplete && (
          <motion.div
            className="absolute bottom-8 right-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="font-mono text-[9px] text-text-secondary tracking-[0.3em] opacity-40">
              [ ENTER ]
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
