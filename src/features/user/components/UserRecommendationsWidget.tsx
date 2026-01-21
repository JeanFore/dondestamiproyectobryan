import { useEffect, useState } from 'react';
import { useLoader } from '@/context/LoaderContext';
import { fetchUserRecommendations, type UserRecommendations } from '../services/user.api';
import { Lightbulb, Target, TrendingUp, AlertTriangle, Wallet, Activity } from 'lucide-react';
import { formatCurrency } from '@/features/portfolio/utils/formatting';

export function UserRecommendationsWidget() {
    const { startLoading, stopLoading } = useLoader();
    const [data, setData] = useState<UserRecommendations | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            startLoading('user-recommendations');
            try {
                const result = await fetchUserRecommendations();
                if (mounted) setData(result);
            } catch (err) {
                if (mounted) setError('Failed to load recommendations');
            } finally {
                if (mounted) stopLoading('user-recommendations');
            }
        };
        load();
        return () => {
            mounted = false;
            stopLoading('user-recommendations');
        };
    }, [startLoading, stopLoading]);

    if (error) {
        return (
            <div className="flex h-full items-center justify-center rounded-3xl border border-white/10 bg-slate-950/50 p-6 text-sm text-rose-400">
                <AlertTriangle className="mr-2 h-4 w-4" />
                {error}
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="h-full space-y-4 rounded-3xl border border-white/10 bg-slate-950/50 p-6 backdrop-blur-sm">
            <header className="flex items-center justify-between">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">AI Analysis</p>
                    <h2 className="text-xl font-semibold text-white">Trading Recommendations</h2>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1">
                    <Activity className="h-3 w-3 text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-400 capitalize">{data.risk_level} Risk</span>
                </div>
            </header>

            <div className="grid gap-4 sm:grid-cols-2">
                {/* Capital & Usage */}
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <div className="mb-3 flex items-center gap-2 text-slate-300">
                        <Wallet className="h-4 w-4 text-indigo-400" />
                        <h3 className="text-sm font-medium">Capital Efficiency</h3>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Net Worth Used</span>
                            <span className="font-mono text-slate-200">{formatCurrency(data.net_worth_used)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Live Balance</span>
                            <span className="font-mono text-slate-200">{formatCurrency(data.live_balance_used)}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-400">
                            <span className="uppercase tracking-wider">Bucket:</span>
                            <span className="rounded bg-white/10 px-1.5 py-0.5 font-medium text-white capitalize">{data.capital_bucket}</span>
                        </div>
                    </div>
                </div>

                {/* Risk Management */}
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <div className="mb-3 flex items-center gap-2 text-slate-300">
                        <Target className="h-4 w-4 text-rose-400" />
                        <h3 className="text-sm font-medium">Risk Guidelines</h3>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <p className="text-[10px] uppercase text-slate-500">Leverage Limit</p>
                            <p className="text-xs font-medium text-slate-200">{data.leverage_hint}</p>
                        </div>
                        <div>
                            <p className="text-[10px] uppercase text-slate-500">Position Sizing</p>
                            <p className="text-xs font-medium text-slate-200">{data.position_sizing_hint}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                {/* Instruments */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <TrendingUp className="h-3 w-3" />
                        Recommended Instruments
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {data.instrument_suggestions.map((inst, i) => (
                            <span key={i} className="rounded-lg border border-sky-500/20 bg-sky-500/10 px-2.5 py-1.5 text-xs text-sky-300">
                                {inst}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Styles */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <Lightbulb className="h-3 w-3" />
                        Trading Style
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {data.style_suggestions.map((style, i) => (
                            <span key={i} className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-300">
                                {style}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
