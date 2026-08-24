import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "motion/react";

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export default function CircularProgress({
  percentage,
  size = 80,
  strokeWidth = 6,
  className = "",
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Track the animated percentage count-up
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, percentage, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (value) => {
        setDisplayValue(Math.round(value));
      },
    });
    return () => controls.stop();
  }, [percentage]);

  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  return (
    <div 
      className={`relative flex items-center justify-center select-none ${className}`} 
      style={{ width: size, height: size }}
      id={`circular-progress-${percentage}`}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <linearGradient id="goldCircularGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" /> {/* amber-500 */}
            <stop offset="50%" stopColor="#fbbf24" /> {/* amber-400 */}
            <stop offset="100%" stopColor="#d97706" /> {/* amber-600 */}
          </linearGradient>
          <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Background Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#262626" // neutral-800
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Animated Active Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#goldCircularGradient)"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          style={{ strokeDasharray: circumference }}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          filter="url(#goldGlow)"
        />
      </svg>

      {/* Centered Percentage Label */}
      <div className="absolute flex flex-col items-center justify-center">
        <motion.span 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-xs font-mono font-black text-gold-400"
        >
          {displayValue}%
        </motion.span>
      </div>
    </div>
  );
}
