"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import IntroScene from "./scenes/IntroScene";
import AuthScene from "./scenes/AuthScene";
import TimelineScene from "./scenes/TimelineScene";
import HouseScene from "./scenes/HouseScene";
import LakeScene from "./scenes/LakeScene";
import FinalRoomScene from "./scenes/FinalRoomScene";
import DrawingCanvas from "./ui/DrawingCanvas";
import { audioManager } from "./audio/AudioManager";

export default function SceneManager() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [visitCount, setVisitCount] = useState(1);
  const [isClient, setIsClient] = useState(false);
  const [activeSymbol, setActiveSymbol] = useState("");
  const [isAccelerated, setIsAccelerated] = useState(false);
  const [showMetadata, setShowMetadata] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const visits = localStorage.getItem("visitCount");
    const parsedVisits = visits ? parseInt(visits, 10) : 0;
    const newCount = parsedVisits + 1;
    setVisitCount(newCount);
    localStorage.setItem("visitCount", newCount.toString());
  }, []);

  // Set up global keys (Hold Enter to speed up, Esc to toggle metadata)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Initialize audio on first keypress
      if (!audioStarted) {
        audioManager.init();
        setAudioStarted(true);
      } else {
        audioManager.resume();
      }

      if (e.key === "Enter") {
        setIsAccelerated(true);
      }
      if (e.key === "Escape") {
        setShowMetadata((prev) => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        setIsAccelerated(false);
      }
    };

    const handleMouseDown = () => {
      if (!audioStarted) {
        audioManager.init();
        setAudioStarted(true);
      } else {
        audioManager.resume();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("mousedown", handleMouseDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, [audioStarted]);

  // Set page symbol based on scene changes
  useEffect(() => {
    // Reset symbol on scene transitions
    setActiveSymbol("");
  }, [sceneIndex]);

  // Stable next scene transition handler to avoid unmounting listeners
  const handleNext = useCallback(() => {
    setSceneIndex((idx) => {
      if (idx === 5) return 0;
      return idx + 1;
    });
  }, []);

  const handleMuteToggle = () => {
    const nextMuted = audioManager.toggleMute();
    setIsMuted(nextMuted);
  };

  const props = {
    setSymbol: setActiveSymbol,
    isAccelerated,
  };

  if (!isClient) return null;

  return (
    <main className="w-full h-screen flex flex-col items-center justify-center relative overflow-hidden bg-background select-none">
      {/* 1. Atmospheric Vignette */}
      <div className="absolute inset-0 pointer-events-none z-30 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.85)_100%)]" />

      {/* 2. CRT Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none z-35 opacity-[0.015] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]" />

      {/* 3. Screen Flicker */}
      <div className="absolute inset-0 pointer-events-none z-40 animate-[flicker_12s_infinite] bg-text-primary/[-0.01] mix-blend-overlay" />

      {/* 4. Global Sound Mute/Unmute Control Toggle */}
      {audioStarted && (
        <button
          onClick={handleMuteToggle}
          className="absolute top-8 left-8 z-50 font-serif text-[10px] sm:text-xs text-text-secondary opacity-35 hover:opacity-100 transition-opacity tracking-[0.25em] uppercase bg-transparent border-none outline-none cursor-pointer"
        >
          [ sound: {isMuted ? "off" : "on"} ]
        </button>
      )}

      {/* 5. Sketching Canvas */}
      <DrawingCanvas symbol={activeSymbol} sceneIndex={sceneIndex} isAccelerated={isAccelerated} />

      {/* 6. Scenes View */}
      <div className="z-20 w-full h-full flex items-center justify-center">
        <AnimatePresence mode="wait">
          {sceneIndex === 0 && (
            <IntroScene key="intro" onNext={handleNext} visitCount={visitCount} {...props} />
          )}
          {sceneIndex === 1 && (
            <AuthScene key="auth" onNext={handleNext} {...props} />
          )}
          {sceneIndex === 2 && (
            <TimelineScene key="timeline" onNext={handleNext} {...props} />
          )}
          {sceneIndex === 3 && (
            <HouseScene key="house" onNext={handleNext} {...props} />
          )}
          {sceneIndex === 4 && (
            <LakeScene key="lake" onNext={handleNext} {...props} />
          )}
          {sceneIndex === 5 && (
            <FinalRoomScene key="final" onNext={handleNext} {...props} />
          )}
        </AnimatePresence>
      </div>

      {/* 7. Metadata Overlay (ESC key toggle, relocated to top right to avoid overlap) */}
      <AnimatePresence>
        {showMetadata && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            className="absolute top-8 right-8 z-40 flex flex-col gap-2 font-mono text-[9px] text-text-secondary uppercase tracking-[0.2em] text-right"
          >
            <p>archive: memory_dump_v1.09</p>
            <p>status: corrupted_integrity</p>
            <p>visitor_id: 0x{visitCount.toString(16).padStart(4, "0")}</p>
            <p>timestamp: {new Date().toISOString().slice(0, 19).replace("T", " ")}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
