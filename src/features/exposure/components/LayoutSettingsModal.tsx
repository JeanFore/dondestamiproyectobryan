import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface LayoutSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    visiblePanels: Record<string, boolean>;
    togglePanel: (panelId: string) => void;
}

export const PANEL_LABELS: Record<string, string> = {
    netDrift: "Net Drift (Premium)",
    gexProfile: "Net GEX Profile",
    openInterest: "Open Interest",
    intervalMap: "Interval Map (GEX)",
    gexHeatmap: "GEX Heatmap (Fluid)",
    maxPain: "Max Pain Curve"
};

export default function LayoutSettingsModal({ isOpen, onClose, visiblePanels, togglePanel }: LayoutSettingsModalProps) {
    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#222]">
                    <h3 className="text-lg font-bold text-white tracking-wider">DASHBOARD LAYOUT</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-4 space-y-2">
                    <p className="text-xs text-gray-500 mb-4 uppercase tracking-wider">Visible Panels</p>
                    {Object.entries(visiblePanels).map(([key, isVisible]) => (
                        <div
                            key={key}
                            onClick={() => togglePanel(key)}
                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${isVisible
                                ? 'bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20'
                                : 'bg-white/5 border-white/5 hover:bg-white/10 text-gray-400'
                                }`}
                        >
                            <span className={`font-mono font-medium ${isVisible ? 'text-blue-400' : ''}`}>
                                {PANEL_LABELS[key] || key}
                            </span>
                            <div className={`w-10 h-5 rounded-full relative transition-colors ${isVisible ? 'bg-blue-500' : 'bg-gray-600'}`}>
                                <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${isVisible ? 'left-6' : 'left-1'}`} />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-white/10 bg-[#222] flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
