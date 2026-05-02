"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function NeuralBackground() {
  const [nodes, setNodes] = useState<{ x: number, y: number, size: number, duration: number }[]>([]);

  useEffect(() => {
    const newNodes = Array.from({ length: 20 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      duration: Math.random() * 20 + 20
    }));
    setNodes(newNodes);
  }, []);

  return (
    <div style={{ 
      position: "fixed", 
      inset: 0, 
      zIndex: -1, 
      overflow: "hidden", 
      background: "radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%)" 
    }}>
      {/* Grid Pattern */}
      <div style={{ 
        position: "absolute", 
        inset: 0, 
        backgroundImage: "radial-gradient(circle at 2px 2px, rgba(59, 130, 246, 0.1) 1px, transparent 0)", 
        backgroundSize: "50px 50px",
        opacity: 0.5
      }} />

      {/* Floating Neural Nodes */}
      {nodes.map((node, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
            opacity: [0.1, 0.4, 0.1],
          }}
          transition={{
            duration: node.duration,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{
            position: "absolute",
            left: `${node.x}%`,
            top: `${node.y}%`,
            width: `${node.size}px`,
            height: `${node.size}px`,
            borderRadius: "50%",
            background: "var(--primary)",
            boxShadow: `0 0 ${node.size * 5}px var(--primary-glow)`,
            filter: "blur(1px)"
          }}
        />
      ))}

      {/* Light Sweeps */}
      <motion.div
        animate={{
          x: ["-100%", "200%"],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: "30%",
          background: "linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.03), transparent)",
          transform: "skewX(-20deg)"
        }}
      />
    </div>
  );
}
