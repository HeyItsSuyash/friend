"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedText from "../ui/AnimatedText";

interface IntroSceneProps {
  onNext: () => void;
  visitCount: number;
  setSymbol: (symbol: string) => void;
  isAccelerated: boolean;
}

export default function IntroScene({ onNext, visitCount, setSymbol, isAccelerated }: IntroSceneProps) {
  const [step, setStep] = useState(0);

  // The text sequence based on visit count
  let sequence = ["Welcome", "friend", "friend?", "friend."];
  if (visitCount === 2) {
    sequence = ["welcome back.", "friend?", "friend."];
  } else if (visitCount > 2) {
    sequence = ["you returned.", "why?", "friend."];
  }

  useEffect(() => {
    setSymbol(""); // No symbols for intro scene
  }, [setSymbol]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        if (e.repeat) return; // Prevent double trigger/skip on hold
        if (step < sequence.length) {
          setStep((s) => s + 1);
        } else {
          onNext();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, sequence.length, onNext]);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.5, ease: "easeInOut" } }}
    >
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div
            key="splash"
            className="flex flex-col items-center justify-center gap-8 max-w-sm px-6 text-center select-none font-serif"
            initial={{ opacity: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.3 } }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          >
            <h1 className="text-4xl sm:text-4xl tracking-wider text-text-primary">
              "friend"
            </h1>
            <div className="flex flex-col gap-3 text-xs sm:text-sm text-text-secondary leading-relaxed tracking-wide">
              <p>use headphones for the best experience.</p>
              <p>open this site on a pc.</p>
              <p>to go forward, just press enter unless told otherwise.</p>
              <p className="mt-4 opacity-40 italic">also, kindly don't mind me going a little poetic.</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={step}
            className="text-center font-serif text-text-primary text-[1rem] sm:text-lg tracking-[0.2em] lowercase"
            initial={{ opacity: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: isAccelerated ? 0.15 : 0.3 } }}
            transition={{ duration: isAccelerated ? 0.3 : 0.8, ease: "easeInOut" }}
          >
            <AnimatedText
              text={sequence[step - 1]}
              isAccelerated={isAccelerated}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <p className="font-mono text-[9px] text-text-secondary tracking-[0.3em] opacity-40 uppercase whitespace-nowrap">
          {step === 0 ? "press enter to continue" : "[ ENTER ]"}
        </p>
      </div>
    </motion.div>
  );
}
