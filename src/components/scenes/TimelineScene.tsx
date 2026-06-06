"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedText from "../ui/AnimatedText";

interface TimelineSceneProps {
  onNext: () => void;
  setSymbol: (symbol: string) => void;
  isAccelerated: boolean;
}

const memories = [
  { year: "2009", text: "the lake froze early.", symbol: "lake" },
  { year: "2011", text: "someone stopped responding.", symbol: "telephone" },
  { year: "2014", text: "you arrived.", symbol: "doorway" },
  { year: "2016", text: "we met.", symbol: "heart-meet" },
  { year: "2016", text: "we never met.", symbol: "heart-break" },
  { year: "2016", text: "you were not there.", symbol: "heart-dissolve" },
];

export default function TimelineScene({ onNext, setSymbol, isAccelerated }: TimelineSceneProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setSymbol(memories[step].symbol);
  }, [step, setSymbol]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        if (e.repeat) return; // Prevent skipping when holding Enter
        if (step < memories.length - 1) {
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
      className="absolute inset-0 flex flex-col items-center pt-[15vh] overflow-y-auto bg-background px-8 scrollbar-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 3 } }}
      exit={{ opacity: 0, transition: { duration: 3 } }}
    >
      <div className="w-full max-w-sm flex flex-col gap-12 pb-24">
        {memories.slice(0, step + 1).map((memory, index) => (
          <motion.div
            key={index}
            className="flex flex-col gap-2 relative"
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: isAccelerated ? 0.4 : 2, ease: "easeOut" }}
          >
            {/* Year */}
            <span className="font-mono text-[9px] text-text-secondary tracking-[0.3em] opacity-40 uppercase">
              {memory.year}
            </span>

            {/* Memory Text (slightly increased size) */}
            <AnimatedText
              text={memory.text}
              isAccelerated={isAccelerated}
              className={`text-sm sm:text-base tracking-wider text-text-primary ${
                index < step ? "opacity-40" : ""
              }`}
            />

            {/* Arrow connector */}
            {index < step && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.15 }}
                transition={{ duration: 1 }}
                className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[9px] text-text-secondary"
              >
                ↓
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Floating indicators */}
      <div className="fixed bottom-8 right-8 z-20">
        <p className="font-mono text-[9px] text-text-secondary tracking-[0.3em] opacity-40">
          [ ENTER ]
        </p>
      </div>

      {/* Archive index marker */}
      <div className="fixed bottom-8 left-8 z-20 opacity-15">
        <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-text-secondary">
          archive_index // {step + 1}
        </span>
      </div>
    </motion.div>
  );
}
