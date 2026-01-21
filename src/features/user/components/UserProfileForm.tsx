import { useState, useEffect } from 'react';
import { Save, AlertCircle } from 'lucide-react';
import { useLoader } from '@/context/LoaderContext';
import { updateUserProfile, fetchUserProfile, type UserProfile } from '@/features/user/services/user.api';

const RISK_LEVELS = ['low', 'medium', 'high'];
const LEVERAGE_PREFERENCES = ['low', 'moderate', 'high'];
const AVAILABLE_INSTRUMENTS = ['opciones', 'forex', 'cfd', 'stocks', 'futures', 'crypto'];
const TRADING_STYLES = ['swing', 'intraday', 'scalping', 'position'];

export function UserProfileForm() {
    const { startLoading, stopLoading } = useLoader();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState<UserProfile>({
        risk_level: 'medium',
        instruments: [],
        trading_styles: [],
        net_worth: 0,
        objectives: '',
        experience_years: 0,
        leverage_preference: 'moderate',
    });

    useEffect(() => {
        const loadProfile = async () => {
            try {
                startLoading('fetch-profile');
                const profile = await fetchUserProfile();
                if (profile) {
                    setFormData(profile);
                }
            } catch (err) {
                console.error('Failed to load profile:', err);
                // Don't show error on load if it's 404 (profile doesn't exist yet)
            } finally {
                stopLoading('fetch-profile');
            }
        };
        loadProfile();
    }, [startLoading, stopLoading]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);
        startLoading('update-profile');

        try {
            await updateUserProfile(formData);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            console.error(err);
            setError('Failed to update profile. Please try again.');
        } finally {
            setLoading(false);
            stopLoading('update-profile');
        }
    };

    const toggleSelection = (field: 'instruments' | 'trading_styles', value: string) => {
        setFormData(prev => {
            const current = prev[field];
            const exists = current.includes(value);
            return {
                ...prev,
                [field]: exists ? current.filter(item => item !== value) : [...current, value],
            };
        });
    };

    return (
        <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 backdrop-blur-sm">
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-white">Trading Profile</h2>
                <p className="text-sm text-slate-400">Customize your trading preferences and risk profile.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Risk & Leverage */}
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400">Risk Level</label>
                        <select
                            value={formData.risk_level}
                            onChange={e => setFormData(prev => ({ ...prev, risk_level: e.target.value as any }))}
                            className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                            {RISK_LEVELS.map(level => (
                                <option key={level} value={level} className="capitalize">
                                    {level.charAt(0).toUpperCase() + level.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400">Leverage Preference</label>
                        <select
                            value={formData.leverage_preference}
                            onChange={e => setFormData(prev => ({ ...prev, leverage_preference: e.target.value as any }))}
                            className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                            {LEVERAGE_PREFERENCES.map(level => (
                                <option key={level} value={level} className="capitalize">
                                    {level.charAt(0).toUpperCase() + level.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Financials */}
                <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400">Net Worth (USD)</label>
                        <input
                            type="number"
                            min="0"
                            value={formData.net_worth}
                            onChange={e => setFormData(prev => ({ ...prev, net_worth: parseFloat(e.target.value) || 0 }))}
                            className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400">Experience (Years)</label>
                        <input
                            type="number"
                            min="0"
                            value={formData.experience_years}
                            onChange={e => setFormData(prev => ({ ...prev, experience_years: parseFloat(e.target.value) || 0 }))}
                            className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {/* Instruments */}
                <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-400">Preferred Instruments</label>
                    <div className="flex flex-wrap gap-2">
                        {AVAILABLE_INSTRUMENTS.map(instrument => (
                            <button
                                key={instrument}
                                type="button"
                                onClick={() => toggleSelection('instruments', instrument)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${formData.instruments.includes(instrument)
                                        ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                                        : 'bg-slate-900/50 border-white/10 text-slate-400 hover:bg-white/5'
                                    }`}
                            >
                                {instrument.charAt(0).toUpperCase() + instrument.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Trading Styles */}
                <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-400">Trading Styles</label>
                    <div className="flex flex-wrap gap-2">
                        {TRADING_STYLES.map(style => (
                            <button
                                key={style}
                                type="button"
                                onClick={() => toggleSelection('trading_styles', style)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${formData.trading_styles.includes(style)
                                        ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
                                        : 'bg-slate-900/50 border-white/10 text-slate-400 hover:bg-white/5'
                                    }`}
                            >
                                {style.charAt(0).toUpperCase() + style.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Objectives */}
                <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-400">Trading Objectives</label>
                    <textarea
                        rows={3}
                        value={formData.objectives}
                        onChange={e => setFormData(prev => ({ ...prev, objectives: e.target.value }))}
                        className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                        placeholder="Describe your goals (e.g., Growth with drawdown control)"
                    />
                </div>

                {/* Status Messages */}
                {error && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        <AlertCircle className="h-4 w-4" />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                        <Save className="h-4 w-4" />
                        Profile updated successfully!
                    </div>
                )}

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Save className="h-4 w-4" />
                        {loading ? 'Saving...' : 'Save Profile'}
                    </button>
                </div>
            </form>
        </div>
    );
}
