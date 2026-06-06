"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedText from "../ui/AnimatedText";

interface LakeSceneProps {
  onNext: () => void;
  setSymbol: (symbol: string) => void;
  isAccelerated: boolean;
}

const lines = [
  { text: "you stared at the water.", symbol: "lake" },
  { text: "it was darker than you remembered.", symbol: "lake" },
  { text: "something was missing.", symbol: "circles-dissolve" },
];

export default function LakeScene({ onNext, setSymbol, isAccelerated }: LakeSceneProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setSymbol(lines[step].symbol);
  }, [step, setSymbol]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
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
  }, [step, onNext]);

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
          >
            <AnimatedText
              text={lines[step].text}
              isAccelerated={isAccelerated}
              className="text-sm sm:text-base tracking-wider text-text-primary"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute bottom-8 right-8">
        <p className="font-mono text-[9px] text-text-secondary tracking-[0.3em] opacity-40">
          [ ENTER ]
        </p>
      </div>
    </motion.div>
  );
}
