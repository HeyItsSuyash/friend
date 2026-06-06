"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedText from "../ui/AnimatedText";
import CinematicTypewriter from "../ui/CinematicTypewriter";

interface FinalRoomSceneProps {
  onNext: () => void;
  setSymbol: (symbol: string) => void;
  isAccelerated: boolean;
}

const lines = [
  { text: "you are here.", symbol: "doorway", isParagraph: false },
  { text: "the door is closed.", symbol: "doorway", isParagraph: false },
  { text: "it was always closed.", symbol: "bulb", isParagraph: false },
  { 
    text: "the memory is fading now, dissolving into grain and noise. you were here, or perhaps you were never here. we built this place to remember you, but the details are drifting. the doors remain locked. the elevator never returns. the lake is frozen solid.", 
    symbol: "circles-dissolve", 
    isParagraph: true 
  },
  { text: "", symbol: "", isParagraph: false },
];

export default function FinalRoomScene({ onNext, setSymbol, isAccelerated }: FinalRoomSceneProps) {
  const [step, setStep] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  useEffect(() => {
    setSymbol(lines[step].symbol);
    if (!lines[step].isParagraph) {
      setIsTypingComplete(true);
    } else {
      setIsTypingComplete(false);
    }
  }, [step, setSymbol]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (isTypingComplete || lines[step].text === "")) {
        if (e.repeat) return; // Prevent multiple skips on hold
        if (step < lines.length - 1) {
          setStep((s) => s + 1);
        } else {
          onNext(); // Loop back or restart the memory cycle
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
            {lines[step].text !== "" ? (
              lines[step].isParagraph ? (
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
              )
            ) : (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.15 }}
                transition={{ delay: 1, duration: 2 }}
                className="font-mono text-[8px] text-text-secondary tracking-[0.4em] uppercase"
              >
                [ end of memory ]
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {(isTypingComplete || lines[step].text === "") && (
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
