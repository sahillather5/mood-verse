"use client";

import React from "react";

export function ParticleBackground() {
  return (
    <>
      <style>{`
        @keyframes float-up {
          0% {
            transform: translateY(100vh) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100vh) translateX(100px);
            opacity: 0;
          }
        }

        @keyframes float-up-2 {
          0% {
            transform: translateY(100vh) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 0.8;
          }
          90% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(-100vh) translateX(-100px);
            opacity: 0;
          }
        }

        @keyframes float-up-3 {
          0% {
            transform: translateY(100vh) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 0.6;
          }
          90% {
            opacity: 0.6;
          }
          100% {
            transform: translateY(-100vh) translateX(50px);
            opacity: 0;
          }
        }

        .particle {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }

        .particle-1 {
          width: 4px;
          height: 4px;
          background: rgba(108, 99, 255, 0.6);
          animation: float-up 20s infinite;
        }

        .particle-2 {
          width: 2px;
          height: 2px;
          background: rgba(0, 212, 255, 0.5);
          animation: float-up-2 25s infinite;
          animation-delay: 5s;
        }

        .particle-3 {
          width: 3px;
          height: 3px;
          background: rgba(108, 99, 255, 0.4);
          animation: float-up-3 30s infinite;
          animation-delay: 10s;
        }

        .particle-4 {
          width: 2px;
          height: 2px;
          background: rgba(0, 212, 255, 0.4);
          animation: float-up 22s infinite;
          animation-delay: 15s;
        }

        .particle-5 {
          width: 3px;
          height: 3px;
          background: rgba(108, 99, 255, 0.5);
          animation: float-up-2 28s infinite;
          animation-delay: 3s;
        }
      `}</style>

      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Particle 1 */}
        <div
          className="particle particle-1"
          style={{ left: "10%", bottom: "-50px" }}
        />
        {/* Particle 2 */}
        <div
          className="particle particle-2"
          style={{ left: "25%", bottom: "-100px" }}
        />
        {/* Particle 3 */}
        <div
          className="particle particle-3"
          style={{ left: "40%", bottom: "-150px" }}
        />
        {/* Particle 4 */}
        <div
          className="particle particle-4"
          style={{ left: "60%", bottom: "-200px" }}
        />
        {/* Particle 5 */}
        <div
          className="particle particle-5"
          style={{ left: "75%", bottom: "-80px" }}
        />
        {/* Particle 6 */}
        <div
          className="particle particle-1"
          style={{ left: "85%", bottom: "-120px" }}
        />
        {/* Particle 7 */}
        <div
          className="particle particle-2"
          style={{ left: "15%", bottom: "-180px" }}
        />
        {/* Particle 8 */}
        <div
          className="particle particle-3"
          style={{ left: "50%", bottom: "-250px" }}
        />
        {/* Particle 9 */}
        <div
          className="particle particle-4"
          style={{ left: "70%", bottom: "-50px" }}
        />
        {/* Particle 10 */}
        <div
          className="particle particle-5"
          style={{ left: "35%", bottom: "-100px" }}
        />
      </div>
    </>
  );
}
