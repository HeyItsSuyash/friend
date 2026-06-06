"use client";

import { motion } from "framer-motion";

interface AnimatedTextProps {
  text: string;
  delay?: number;
  className?: string;
  isAccelerated?: boolean;
}

export default function AnimatedText({ text, delay = 0, className = "", isAccelerated = false }: AnimatedTextProps) {
  // If accelerated, speed up duration and delay
  const duration = isAccelerated ? 0.3 : 0.8;
  const currentDelay = isAccelerated ? delay / 8 : delay;

  return (
    <motion.p
      className={`font-serif tracking-wide text-text-primary ${className}`}
      initial={{ opacity: 0, filter: "blur(4px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration, delay: currentDelay, ease: "easeInOut" }}
    >
      {text}
    </motion.p>
  );
}
