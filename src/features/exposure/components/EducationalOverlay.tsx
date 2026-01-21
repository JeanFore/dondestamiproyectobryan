import { motion, AnimatePresence } from 'framer-motion';
import { ChartExplanation } from '../api/greeks';
import { Info, X, Lightbulb, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface EducationalOverlayProps {
    explanation?: ChartExplanation;
    isVisible: boolean;
    onClose?: () => void;
}

export default function EducationalOverlay({ explanation, isVisible, onClose }: EducationalOverlayProps) {
    const [isExpanded, setIsExpanded] = useState(false); // Default to collapsed for visibility

    if (!explanation || !isVisible) return null;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 pointer-events-none p-4 flex flex-col items-end justify-start"
                >
                    {/* Floating Particles/Glow - "Muy Animada" */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <motion.div
                            animate={{
                                scale: [1, 1.2, 1],
                                rotate: [0, 90, 0],
                                opacity: [0.3, 0.5, 0.3],
                            }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl"
                        />
                        <motion.div
                            animate={{
                                scale: [1, 1.3, 1],
                                rotate: [0, -60, 0],
                                opacity: [0.2, 0.4, 0.2],
                            }}
                            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                            className="absolute -bottom-20 -left-20 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"
                        />
                    </div>

                    <motion.div
                        initial={{ scale: 0.9, y: 20, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.9, y: 20, opacity: 0 }}
                        className="relative w-full max-w-sm pointer-events-auto bg-zinc-900/90 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden backdrop-blur-xl"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-cyan-900/50 to-purple-900/50 p-4 border-b border-white/10 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg shadow-lg">
                                    <Lightbulb className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white leading-tight">{explanation.title}</h3>
                                    <span className="text-xs text-cyan-300 font-mono">EDUCATIONAL MODE</span>
                                </div>
                            </div>
                            {/* Toggle Details Button */}
                            <button
                                onClick={() => setIsExpanded(!isExpanded)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                {isExpanded ? 'Hide Details' : 'Show Details'}
                            </button>
                        </div>

                        {/* Content */}
                        <AnimatePresence>
                            {isExpanded && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="p-5 space-y-4"
                                >
                                    {/* Description */}
                                    <p className="text-sm text-gray-300 leading-relaxed italic border-l-2 border-cyan-500 pl-3">
                                        "{explanation.description}"
                                    </p>

                                    {/* How To Read */}
                                    <div className="space-y-2">
                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                            <Info className="w-3 h-3" /> How to Read
                                        </h4>
                                        <ul className="space-y-2">
                                            {explanation.how_to_read.map((item, idx) => (
                                                <motion.li
                                                    key={idx}
                                                    initial={{ x: -10, opacity: 0 }}
                                                    animate={{ x: 0, opacity: 1 }}
                                                    transition={{ delay: idx * 0.1 + 0.2 }}
                                                    className="text-xs text-gray-400 flex items-start gap-2 bg-white/5 p-2 rounded-md"
                                                >
                                                    <span className="text-cyan-400 mt-0.5">•</span>
                                                    {item}
                                                </motion.li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* Key Signals */}
                                    <div className="space-y-2">
                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                            <TrendingUp className="w-3 h-3" /> Key Signals
                                        </h4>
                                        <div className="grid gap-2">
                                            {explanation.key_signals.map((signal, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ y: 10, opacity: 0 }}
                                                    animate={{ y: 0, opacity: 1 }}
                                                    transition={{ delay: idx * 0.1 + 0.4 }}
                                                    className="px-3 py-2 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 text-xs text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.1)]"
                                                >
                                                    <span className="font-bold mr-1">Signal:</span>
                                                    {signal}
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {!isExpanded && (
                            <div className="p-4 text-center">
                                <p className="text-sm text-gray-400">{explanation.description}</p>
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
