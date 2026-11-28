"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export interface StreamingTextProps {
  text: string;
  speed?: number;
  delay?: number;
  cursor?: boolean;
  loop?: boolean;
  pauseDuration?: number;
  className?: string;
  onComplete?: () => void;
}

export function StreamingText({
  text,
  speed = 30,
  delay = 200,
  cursor = true,
  loop = false,
  pauseDuration = 3000,
  className = "",
  onComplete,
}: StreamingTextProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    let interval: NodeJS.Timeout;
    let charIndex = 0;

    setDisplayedText("");
    setIsDone(false);

    timeout = setTimeout(() => {
      interval = setInterval(() => {
        if (charIndex < text.length) {
          setDisplayedText(text.slice(0, charIndex + 1));
          charIndex++;
        } else {
          clearInterval(interval);
          setIsDone(true);
          if (onComplete) onComplete();

          if (loop) {
            timeout = setTimeout(() => {
              charIndex = 0;
              setDisplayedText("");
              setIsDone(false);
            }, pauseDuration);
          }
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, speed, delay, loop, pauseDuration, onComplete]);

  return (
    <span className={`inline-block font-inherit ${className}`}>
      {displayedText}
      {cursor && (!isDone || loop) && (
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          className="inline-block ml-0.5 font-bold"
          style={{ color: "var(--primary-color)" }}
        >
          ▍
        </motion.span>
      )}
    </span>
  );
}

export default StreamingText;
