import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { fetchOptionDetails, OptionQuoteSnapshot } from '../api/greeks';
import ModalPortal from '@/features/portfolio/components/ui/ModalPortal';
import { cn } from '@/lib/utils';

interface OptionDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    strike: number | null;
}

export default function OptionDetailsModal({ isOpen, onClose, strike }: OptionDetailsModalProps) {
    const [callData, setCallData] = useState<OptionQuoteSnapshot | null>(null);
    const [putData, setPutData] = useState<OptionQuoteSnapshot | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && strike) {
            const fetchData = async () => {
                setLoading(true);
                try {
                    // Assuming next expiration for now, in a real app this would be selectable or calculated
                    const expiration = new Date().toISOString().slice(0, 10).replace(/-/g, '');

                    // Fetch both Call and Put for the strike
                    // Note: In a real scenario, we might need to handle expiration logic better
                    // For now, we'll mock or assume the API handles "nearest" if expiration is generic, 
                    // or we just pass a placeholder if the API requires it.
                    // Based on prompt, endpoint is: /api/v1/greeks/spy/option?expiration=YYYYMMDD&strike=600&right=C

                    // Let's assume we fetch for the next monthly or weekly. 
                    // For this implementation, I'll trigger the fetch but since I don't have the exact expiration logic
                    // I'll rely on the API to potentially handle a default or I'll just use a hardcoded one for the "prototype" feel
                    // or better yet, just show loading state and then data.

                    const [callRes, putRes] = await Promise.all([
                        fetchOptionDetails('20251219', strike, 'C'), // Example expiration
                        fetchOptionDetails('20251219', strike, 'P')
                    ]);

                    setCallData(callRes);
                    setPutData(putRes);
                } catch (error) {
                    console.error("Failed to fetch option details", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
        }
    }, [isOpen, strike]);

    if (!isOpen) return null;

    return (
        <ModalPortal>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="relative w-full max-w-4xl bg-gray-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-gray-900/50">
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-wider">STRIKE DETAILS</h2>
                            <p className="text-sm text-cyan-400 font-mono mt-1">SPY ${strike?.toFixed(2)}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 min-h-[300px]">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-64 space-y-4">
                                <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
                                <p className="text-sm text-muted-foreground animate-pulse">Fetching live market data...</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-8">
                                {/* CALLS */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-green-400">CALLS</h3>
                                        <span className="text-xs font-mono text-gray-500">{callData?.symbol}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <MetricBox label="Bid" value={callData?.bid} prefix="$" />
                                        <MetricBox label="Ask" value={callData?.ask} prefix="$" />
                                        <MetricBox label="Delta" value={callData?.greeks.delta} color="text-blue-400" />
                                        <MetricBox label="Gamma" value={callData?.greeks.gamma} color="text-purple-400" />
                                        <MetricBox label="Vega" value={callData?.greeks.vega} />
                                        <MetricBox label="Theta" value={callData?.greeks.theta} color="text-red-400" />
                                        <MetricBox label="Volume" value={callData?.volume} />
                                        <MetricBox label="Open Int" value={callData?.open_interest} />
                                    </div>
                                </div>

                                {/* PUTS */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-red-400">PUTS</h3>
                                        <span className="text-xs font-mono text-gray-500">{putData?.symbol}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <MetricBox label="Bid" value={putData?.bid} prefix="$" />
                                        <MetricBox label="Ask" value={putData?.ask} prefix="$" />
                                        <MetricBox label="Delta" value={putData?.greeks.delta} color="text-blue-400" />
                                        <MetricBox label="Gamma" value={putData?.greeks.gamma} color="text-purple-400" />
                                        <MetricBox label="Vega" value={putData?.greeks.vega} />
                                        <MetricBox label="Theta" value={putData?.greeks.theta} color="text-red-400" />
                                        <MetricBox label="Volume" value={putData?.volume} />
                                        <MetricBox label="Open Int" value={putData?.open_interest} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ModalPortal>
    );
}

function MetricBox({ label, value, prefix = '', color = 'text-white' }: { label: string, value?: number, prefix?: string, color?: string }) {
    return (
        <div className="bg-white/5 rounded-lg p-3 border border-white/5">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">{label}</p>
            <p className={cn("text-lg font-mono font-medium", color)}>
                {value !== undefined ? `${prefix}${value.toFixed(3)}` : '-'}
            </p>
        </div>
    );
}
