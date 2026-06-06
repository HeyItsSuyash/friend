"use client";

import { useState, useEffect, useRef } from "react";
import { audioManager } from "../audio/AudioManager";

interface CinematicTypewriterProps {
  text: string;
  className?: string;
  onComplete?: () => void;
  delay?: number; // Initial start delay in ms
  isAccelerated?: boolean;
}

export default function CinematicTypewriter({
  text,
  className = "",
  onComplete,
  delay = 0,
  isAccelerated = false,
}: CinematicTypewriterProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reset when text changes
  useEffect(() => {
    setDisplayedText("");
    setCurrentIndex(0);
  }, [text]);

  useEffect(() => {
    if (currentIndex >= text.length) {
      if (onComplete) onComplete();
      return;
    }

    const typeNextChar = () => {
      const char = text[currentIndex];
      setDisplayedText((prev) => prev + char);
      setCurrentIndex((prev) => prev + 1);

      // Play subtle typewriter audio click
      // We skip playing audio for spaces or newlines to keep it organic
      if (char !== " " && char !== "\n") {
        audioManager.playTypewriter();
      }
    };

    // Calculate delay for next character
    let nextDelay = 35 + Math.random() * 45; // Default human variance (35-80ms)

    if (currentIndex > 0) {
      const prevChar = text[currentIndex - 1];
      if (prevChar === "." || prevChar === "?" || prevChar === "!") {
        nextDelay = 650; // Dramatic pause after sentences
      } else if (prevChar === "," || prevChar === ";" || prevChar === "-") {
        nextDelay = 300; // Noticeable pause after punctuation
      }
    }

    // Accelerate if Enter is held
    if (isAccelerated) {
      nextDelay = Math.max(5, nextDelay / 8);
    }

    const startTimeout = () => {
      timerRef.current = setTimeout(typeNextChar, nextDelay);
    };

    if (currentIndex === 0 && delay > 0) {
      // First character delayed start
      timerRef.current = setTimeout(typeNextChar, isAccelerated ? delay / 5 : delay);
    } else {
      startTimeout();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, text, delay, onComplete, isAccelerated]);

  // Support instant completion on Enter key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        if (currentIndex < text.length) {
          setDisplayedText(text);
          setCurrentIndex(text.length);
          if (onComplete) onComplete();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [text, currentIndex, onComplete]);

  return (
    <span className={`font-serif tracking-wide whitespace-pre-wrap ${className}`}>
      {displayedText}
    </span>
  );
}
