import React from 'react';
import { Wallet, ArrowRight } from 'lucide-react';

export function LandingHome({ onLoginClick }) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden kraft-ledger-bg text-[#18181B]">
      {/* Subtle Warm Paper Grain Texture */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full opacity-[0.035] z-0"
        aria-hidden="true"
      >
        <filter id="warm-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#warm-paper-grain)" />
      </svg>

      {/* Outer-Edge Hand-Crafted Flat-Lay Budget Illustrations (center stays completely clean) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Top-Right Edge: Small Serrated Paper Receipt */}
        <svg
          className="absolute -top-3 right-6 sm:right-14 w-40 sm:w-48 text-[#18181B] opacity-85 rotate-[6deg] drop-shadow-[0_6px_14px_rgba(24,24,27,0.08)]"
          viewBox="0 0 180 210"
          fill="none"
        >
          <path
            d="M14 0 H166 V194 L156 186 L146 194 L136 186 L126 194 L116 186 L106 194 L96 186 L86 194 L76 186 L66 194 L56 186 L46 194 L36 186 L26 194 L14 186 Z"
            fill="#FFFFFF"
            stroke="#E2DFD5"
            strokeWidth="1.5"
          />
          <line x1="30" y1="36" x2="150" y2="36" stroke="#D6D3CB" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="32" y="58" fill="#57534E" fontSize="10" fontFamily="monospace">
            CHAI &amp; BUN
          </text>
          <text x="148" y="58" textAnchor="end" fill="#18181B" fontSize="10" fontFamily="monospace" fontWeight="700">
            ₹35
          </text>
          <text x="32" y="80" fill="#57534E" fontSize="10" fontFamily="monospace">
            MESS THALI
          </text>
          <text x="148" y="80" textAnchor="end" fill="#18181B" fontSize="10" fontFamily="monospace" fontWeight="700">
            ₹85
          </text>
          <text x="32" y="102" fill="#57534E" fontSize="10" fontFamily="monospace">
            PRINT LAB
          </text>
          <text x="148" y="102" textAnchor="end" fill="#18181B" fontSize="10" fontFamily="monospace" fontWeight="700">
            ₹40
          </text>
          <line x1="30" y1="122" x2="150" y2="122" stroke="#D6D3CB" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="32" y="144" fill="#1B4332" fontSize="11" fontFamily="monospace" fontWeight="700">
            TOTAL
          </text>
          <text x="148" y="144" textAnchor="end" fill="#1B4332" fontSize="12" fontFamily="monospace" fontWeight="700">
            ₹160
          </text>
        </svg>

        {/* Bottom-Left Edge: Stitched Leather Wallet + Rupee Coins */}
        <svg
          className="absolute -bottom-6 -left-6 sm:left-8 w-52 sm:w-64 -rotate-[8deg] drop-shadow-[0_10px_20px_rgba(24,24,27,0.12)]"
          viewBox="0 0 260 190"
          fill="none"
        >
          {/* Wallet Body */}
          <rect
            x="14"
            y="42"
            width="172"
            height="118"
            rx="14"
            fill="#4A3525"
            stroke="#322318"
            strokeWidth="2"
          />
          {/* Inner Stitch Line */}
          <rect
            x="22"
            y="50"
            width="156"
            height="102"
            rx="10"
            stroke="#C8A986"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          {/* Crisp Paper Note Peeking Out */}
          <path
            d="M44 42 L52 18 L156 22 L148 42 Z"
            fill="#ECFDF5"
            stroke="#A7F3D0"
            strokeWidth="1.5"
          />
          <text x="98" y="35" textAnchor="middle" fill="#1B4332" fontSize="11" fontWeight="700" fontFamily="sans-serif">
            ₹100
          </text>
          {/* Leather Clasp */}
          <rect
            x="138"
            y="84"
            width="54"
            height="34"
            rx="8"
            fill="#3B291C"
            stroke="#2B1D13"
            strokeWidth="1.5"
          />
          <circle cx="154" cy="101" r="5" fill="#D4A359" />

          {/* Rupee Coins beside wallet */}
          <g transform="translate(198, 128)">
            <circle cx="22" cy="22" r="21" fill="#E5C17B" stroke="#B68938" strokeWidth="2" />
            <circle cx="22" cy="22" r="16" stroke="#C59846" strokeWidth="1" strokeDasharray="2 2" />
            <text x="22" y="27" textAnchor="middle" fill="#714F16" fontSize="14" fontWeight="700" fontFamily="sans-serif">
              ₹
            </text>
          </g>
          <g transform="translate(170, 142)">
            <circle cx="17" cy="17" r="16" fill="#D9B36C" stroke="#A67B2E" strokeWidth="1.8" />
            <text x="17" y="22" textAnchor="middle" fill="#6B4A14" fontSize="12" fontWeight="700" fontFamily="sans-serif">
              ₹
            </text>
          </g>
        </svg>

        {/* Bottom-Right Edge: Classic Fountain Pen */}
        <svg
          className="hidden sm:block absolute bottom-6 right-8 sm:right-14 w-48 sm:w-56 rotate-[-32deg] drop-shadow-[0_6px_14px_rgba(24,24,27,0.12)]"
          viewBox="0 0 240 60"
          fill="none"
        >
          {/* Pen Barrel */}
          <rect x="64" y="18" width="162" height="22" rx="11" fill="#1B4332" />
          {/* Brass Band */}
          <rect x="64" y="18" width="10" height="22" fill="#D4A359" />
          {/* Pocket Clip */}
          <rect x="135" y="15" width="76" height="4" rx="2" fill="#D4A359" />
          {/* Grip */}
          <path d="M64 20 L42 23 V35 L64 38 Z" fill="#18181B" />
          {/* Gold Nib */}
          <path d="M42 23 L12 29 L42 35 Z" fill="#E5C17B" stroke="#A67B2E" strokeWidth="1.2" />
          <line x1="12" y1="29" x2="31" y2="29" stroke="#5C4012" strokeWidth="1.2" />
          <circle cx="32" cy="29" r="1.5" fill="#5C4012" />
        </svg>
      </div>

      {/* Minimal Top Bar: Money Mate Logo + budget_mate tag */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6">
        <div className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1B4332] flex items-center justify-center text-white shadow-sm">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="font-editorial font-bold text-lg text-[#18181B]">
            Money Mate
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[#FFFFFF]/90 text-[#57534E] border border-[#E6E4DD]">
            budget_mate
          </span>
        </div>
      </header>

      {/* Clean, Uncluttered Centered Hero: Short Title + One Prominent Login Button */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-12">
        <div className="text-center max-w-lg mx-auto space-y-7">
          <h1 className="font-editorial font-bold text-5xl sm:text-6xl tracking-tight text-[#18181B]">
            Money Mate
          </h1>

          <div>
            <button
              type="button"
              onClick={onLoginClick}
              className="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-base text-white bg-[#1B4332] hover:bg-[#143326] active:translate-y-px transition-all shadow-[0_3px_10px_rgba(27,67,50,0.22)]"
            >
              <span>Login</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
