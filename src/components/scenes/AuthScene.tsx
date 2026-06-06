"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface AuthSceneProps {
  onNext: () => void;
  setSymbol: (symbol: string) => void;
  isAccelerated: boolean;
}

export default function AuthScene({ onNext, setSymbol, isAccelerated }: AuthSceneProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [customKey, setCustomKey] = useState("");

  useEffect(() => {
    setSymbol(""); // No symbols during auth scene
  }, [setSymbol]);

  // Support global Enter key bypass when inputs are not focused
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        if (e.repeat) return; // Prevent double trigger
        const activeNode = document.activeElement;
        const isInput = activeNode && (activeNode.tagName === "INPUT" || activeNode.tagName === "BUTTON");
        if (!isInput) {
          onNext();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNext]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext(); // Proceed forward on submit
  };

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-background px-8 overflow-y-auto py-12 scrollbar-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 3 } }}
      exit={{ opacity: 0, transition: { duration: 3 } }}
    >
      <div className="w-full max-w-sm flex flex-col gap-12">
        {/* Form Title */}
        <div className="text-center">
          <p className="font-serif text-[11px] text-text-secondary tracking-[0.3em] uppercase opacity-45">
            identity verification // segment 00
          </p>
        </div>

        {/* Input Form (using font-serif to match the rest of the website) */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 font-serif text-sm">
          <div className="flex flex-col gap-2">
            <label className="text-text-secondary tracking-widest uppercase text-[10px] opacity-60 leading-normal">
              email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent border-b border-text-secondary/35 focus:border-text-primary text-text-primary outline-none py-1 transition-colors text-sm font-serif tracking-wider"
              autoComplete="off"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-text-secondary tracking-widest uppercase text-[10px] opacity-60 leading-normal">
              password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent border-b border-text-secondary/35 focus:border-text-primary text-text-primary outline-none py-1 transition-colors text-sm font-serif tracking-wider"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-text-secondary tracking-widest uppercase text-[10px] opacity-60 leading-normal">
              type in something only my friend would know
            </label>
            <input
              type="text"
              value={customKey}
              onChange={(e) => setCustomKey(e.target.value)}
              className="bg-transparent border-b border-text-secondary/35 focus:border-text-primary text-text-primary outline-none py-1 transition-colors text-sm font-serif tracking-wider"
              autoComplete="off"
            />
          </div>

          {/* Text button to enter */}
          <div className="flex justify-center mt-4">
            <button
              type="submit"
              className="text-text-primary font-serif text-[11px] tracking-[0.25em] uppercase opacity-75 hover:opacity-100 transition-opacity border border-text-secondary/25 px-6 py-2 bg-surface/30"
            >
              [ enter ]
            </button>
          </div>
        </form>

        {/* Instructions */}
        <div className="flex flex-col gap-4 border-t border-text-secondary/15 pt-8 text-center">
          <p className="font-serif text-xs sm:text-sm text-text-secondary leading-relaxed tracking-wider text-justify">
            Hey there, my friend. I am both amazed and obliged that you have come this far, 
            both because of your efforts, and because of your skills that made your efforts 
            fruitful. This is a private website nobody else can access to, each access is 
            informed to me and one can access after it only if I approve, otherwise, the 
            IP from which it is accessed is blacklisted and cannot be used for future accessing. 
            For the final field of entry, enter something only you and me shall know and understand.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
