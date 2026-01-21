import { Edit2, Wallet, TrendingUp } from 'lucide-react';
import type { Account } from '@/features/accounts/services/accounts.api';
import { formatCurrency } from '@/features/portfolio/utils/formatting';

interface AccountCardProps {
    account: Account;
    onEdit: (account: Account) => void;
}

export function AccountCard({ account, onEdit }: AccountCardProps) {
    return (
        <div className="group relative overflow-hidden rounded-3xl border border-white/5 bg-slate-950/50 p-6 transition-all hover:border-white/10 hover:bg-slate-950/80">
            {/* Background Gradient Effect */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/5 blur-[100px] transition-all group-hover:bg-indigo-500/10" />

            <div className="relative z-10 flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
                            {account.alias}
                        </h3>
                        <p className="font-mono text-xs text-slate-500">{account.ibAccount}</p>
                    </div>
                    <button
                        onClick={() => onEdit(account)}
                        className="rounded-full bg-white/5 p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                        aria-label="Edit account"
                    >
                        <Edit2 className="h-4 w-4" />
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Wallet className="h-3 w-3" />
                            <span>Starting</span>
                        </div>
                        <p className="font-mono text-sm text-slate-300">
                            {formatCurrency(account.startingBalance, account.baseCurrency)}
                        </p>
                    </div>

                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <TrendingUp className="h-3 w-3" />
                            <span>Current</span>
                        </div>
                        <p className="font-mono text-sm font-medium text-emerald-400">
                            {formatCurrency(account.currentBalance, account.baseCurrency)}
                        </p>
                    </div>
                </div>

                {/* Footer / Currency Badge */}
                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-medium text-indigo-400">
                        {account.baseCurrency}
                    </span>
                    <span className="text-[10px] text-slate-600">
                        Updated {new Date(account.updatedAt).toLocaleDateString()}
                    </span>
                </div>
            </div>
        </div>
    );
}
