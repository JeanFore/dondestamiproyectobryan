import React from 'react';

interface GexLegendProps {
    min: number;
    max: number;
    height?: string | number;
}

export default function GexLegend({ min, max, height = "100%" }: GexLegendProps) {
    const range = Math.max(Math.abs(min), Math.abs(max));
    // Ensure we have a valid range
    const val = range === 0 ? 10 : range;

    // Formatting helper
    const fmt = (v: number) => (v / 1e6).toFixed(1) + 'M';

    return (
        <div style={{ height: height, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px 0' }}>
            <div className="text-[10px] text-gray-400 font-bold mb-2 text-center leading-tight">
                Gamma<br />($ Notional)
            </div>

            <div className="relative flex-1 w-4 bg-gradient-to-b from-[#00ccff] via-black to-[#ff0050] rounded-sm border border-white/10">
                {/* Tick Marks & Labels */}

                {/* Top (Max Positive) */}
                <div className="absolute -right-1 top-0 translate-x-full flex items-center">
                    <div className="w-1 h-px bg-gray-500 mr-1"></div>
                    <span className="text-[9px] text-cyan-400 font-mono">{fmt(val)}</span>
                </div>

                {/* Mid-Top */}
                <div className="absolute -right-1 top-1/4 translate-x-full flex items-center">
                    <div className="w-1 h-px bg-gray-700 mr-1"></div>
                    <span className="text-[9px] text-cyan-700 font-mono">{fmt(val / 2)}</span>
                </div>

                {/* Center (0) */}
                <div className="absolute -right-1 top-1/2 -translate-y-1/2 translate-x-full flex items-center">
                    <div className="w-1.5 h-px bg-white/50 mr-1"></div>
                    <span className="text-[9px] text-gray-400 font-mono">0</span>
                </div>

                {/* Mid-Bottom */}
                <div className="absolute -right-1 bottom-1/4 translate-x-full flex items-center">
                    <div className="w-1 h-px bg-gray-700 mr-1"></div>
                    <span className="text-[9px] text-red-900 font-mono">{fmt(-val / 2)}</span>
                </div>

                {/* Bottom (Min Negative) */}
                <div className="absolute -right-1 bottom-0 translate-x-full flex items-center">
                    <div className="w-1 h-px bg-gray-500 mr-1"></div>
                    <span className="text-[9px] text-red-500 font-mono">{fmt(-val)}</span>
                </div>
            </div>
        </div>
    );
}
