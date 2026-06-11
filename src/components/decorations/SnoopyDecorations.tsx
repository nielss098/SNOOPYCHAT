"use client";

import { motion } from "framer-motion";

export function CloudBackground() {
  const clouds = [
    { top: "10%", size: 80, delay: 0, duration: 25 },
    { top: "30%", size: 60, delay: 5, duration: 30 },
    { top: "60%", size: 100, delay: 10, duration: 35 },
    { top: "80%", size: 70, delay: 15, duration: 28 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-40">
      {clouds.map((cloud, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ top: cloud.top, left: "-150px" }}
          animate={{ x: ["0vw", "110vw"] }}
          transition={{
            duration: cloud.duration,
            repeat: Infinity,
            delay: cloud.delay,
            ease: "linear",
          }}
        >
          <svg width={cloud.size * 2} height={cloud.size} viewBox="0 0 200 80">
            <ellipse cx="60" cy="50" rx="50" ry="30" fill="white" stroke="#1a1a1a" strokeWidth="2" />
            <ellipse cx="100" cy="40" rx="40" ry="28" fill="white" stroke="#1a1a1a" strokeWidth="2" />
            <ellipse cx="140" cy="50" rx="45" ry="30" fill="white" stroke="#1a1a1a" strokeWidth="2" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

export function PawPrints() {
  const paws = Array.from({ length: 6 }, (_, i) => ({
    left: `${10 + i * 15}%`,
    top: `${20 + (i % 3) * 25}%`,
    delay: i * 0.3,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-20">
      {paws.map((paw, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl"
          style={{ left: paw.left, top: paw.top }}
          animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity, delay: paw.delay }}
        >
          🐾
        </motion.div>
      ))}
    </div>
  );
}

export function ComicBalloon({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`speech-bubble ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function SnoopyDogHouse() {
  return (
    <motion.svg
      width="120"
      height="100"
      viewBox="0 0 120 100"
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 3, repeat: Infinity }}
    >
      <polygon points="60,10 110,70 10,70" fill="#E85D4C" stroke="#1A1A1A" strokeWidth="2" />
      <rect x="15" y="70" width="90" height="25" fill="#E85D4C" stroke="#1A1A1A" strokeWidth="2" />
      <rect x="45" y="78" width="30" height="17" fill="#1A1A1A" rx="2" />
      <text x="60" y="55" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">
        SNOOPY
      </text>
    </motion.svg>
  );
}

export function WoodstockBird() {
  return (
    <motion.span
      className="text-3xl inline-block"
      animate={{ y: [0, -8, 0], rotate: [-5, 5, -5] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      
    </motion.span>
  );
}
