import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Account, CreateAccountPayload, UpdateAccountPayload } from '@/features/accounts/services/accounts.api';

interface AccountFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (payload: CreateAccountPayload | UpdateAccountPayload) => Promise<void>;
    initialData?: Account | null;
    loading?: boolean;
}

export function AccountFormModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
    loading = false,
}: AccountFormModalProps) {
    const [formData, setFormData] = useState<CreateAccountPayload>({
        ibAccount: '',
        alias: '',
        baseCurrency: 'USD',
        startingBalance: 0,
        currentBalance: 0,
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    ibAccount: initialData.ibAccount,
                    alias: initialData.alias,
                    baseCurrency: initialData.baseCurrency,
                    startingBalance: initialData.startingBalance,
                    currentBalance: initialData.currentBalance,
                });
            } else {
                setFormData({
                    ibAccount: '',
                    alias: '',
                    baseCurrency: 'USD',
                    startingBalance: 0,
                    currentBalance: 0,
                });
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const isEdit = !!initialData;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit(formData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-slate-950 shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
                    <h2 className="text-lg font-semibold text-white">
                        {isEdit ? 'Edit Account' : 'New Account'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400">IB Account Number</label>
                        <input
                            type="text"
                            required
                            disabled={isEdit}
                            value={formData.ibAccount}
                            onChange={e => setFormData(prev => ({ ...prev, ibAccount: e.target.value }))}
                            className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                            placeholder="U1234567"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400">Alias</label>
                        <input
                            type="text"
                            required
                            value={formData.alias}
                            onChange={e => setFormData(prev => ({ ...prev, alias: e.target.value }))}
                            className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            placeholder="Main Trading Account"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-slate-400">Currency</label>
                            <select
                                value={formData.baseCurrency}
                                onChange={e => setFormData(prev => ({ ...prev, baseCurrency: e.target.value }))}
                                className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                                <option value="GBP">GBP</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-medium text-slate-400">Starting Balance</label>
                            <input
                                type="number"
                                required
                                min="0"
                                step="0.01"
                                value={formData.startingBalance}
                                onChange={e => setFormData(prev => ({ ...prev, startingBalance: parseFloat(e.target.value) || 0 }))}
                                className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-400">Current Balance</label>
                        <input
                            type="number"
                            required
                            min="0"
                            step="0.01"
                            value={formData.currentBalance}
                            onChange={e => setFormData(prev => ({ ...prev, currentBalance: parseFloat(e.target.value) || 0 }))}
                            className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Account')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
