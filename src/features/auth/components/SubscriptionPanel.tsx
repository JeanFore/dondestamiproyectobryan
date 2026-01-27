import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles, Zap, Shield, Crown } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming this exists, if not I'll define a utility or use clsx/tailwind-merge directly in imports

// Fallback for cn if it doesn't exist in the project structure yet,
// but usually it's in lib/utils in these types of projects. 
// Given the previous file content didn't import 'cn', I'll use standard className concatenation or check if I need to fetch utils.
// Actually, I'll just use clsx and tailwind-merge directly if needed or keep it simple.
// Looking at package.json, "clsx" and "tailwind-merge" are there.

const plans = [
    {
        id: 'trader',
        name: 'Trader',
        icon: Zap,
        description: 'Perfect for individual traders starting their journey.',
        price: { monthly: 29, yearly: 290 },
        features: ['Real-time market data', 'Basic charting tools', '5 active alerts', 'Community support'],
        color: 'sky',
    },
    {
        id: 'pro',
        name: 'Pro',
        icon: Crown,
        description: 'Advanced tools for serious algorithmic traders.',
        price: { monthly: 99, yearly: 990 },
        features: ['All Trader features', 'API access', 'Unlimited alerts', 'Backtesting engine', 'Priority support'],
        color: 'fuchsia',
        popular: true,
    },
    {
        id: 'institutional',
        name: 'Institutional',
        icon: Shield,
        description: 'Full-scale infrastructure for funds and desks.',
        price: { monthly: 299, yearly: 2990 },
        features: ['All Pro features', 'Dedicated server', 'White-label reports', '24/7 Phone support', 'Custom integrations'],
        color: 'indigo',
    },
];

export function SubscriptionPanel() {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [activePlan, setActivePlan] = useState(1); // Default to Pro (index 1)

    return (
        <div className="relative flex h-full flex-col overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-950/90 p-8 shadow-2xl shadow-black/40">
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.08),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(236,72,153,0.06),transparent_35%)]" />

            {/* Header */}
            <div className="relative z-10 mb-8 flex flex-col items-center text-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.35em] text-sky-100">
                    <Sparkles className="h-3.5 w-3.5 text-sky-200" />
                    Choose Your Edge
                </div>
                <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                    Unlock Full Potential
                </h2>
                <p className="mt-2 text-slate-400">
                    Select the plan that fits your trading scale.
                </p>

                {/* Billing Toggle */}
                <div className="mt-6 flex items-center gap-4 rounded-full border border-white/10 bg-slate-950/50 p-1">
                    <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`rounded-full px-6 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${billingCycle === 'monthly'
                            ? 'bg-white/10 text-white shadow-lg'
                            : 'text-slate-500 hover:text-slate-300'
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setBillingCycle('yearly')}
                        className={`relative rounded-full px-6 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${billingCycle === 'yearly'
                            ? 'bg-gradient-to-r from-sky-500/20 to-fuchsia-500/20 text-white shadow-lg ring-1 ring-white/10'
                            : 'text-slate-500 hover:text-slate-300'
                            }`}
                    >
                        Yearly
                        <span className="absolute -right-2 -top-2 flex h-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[9px] font-bold text-slate-950">
                            -20%
                        </span>
                    </button>
                </div>
            </div>

            {/* Cards View */}
            <div className="relative z-10 flex-1">
                {/* Desktop: Grid View / Mobile: Slider (Concept, implementing as a unified interactive deck for now) */}

                <div className="relative h-full w-full">

                    {/* 
                Refined approach for "Slider" in a confined left panel:
                A horizontal scroll container or a swipeable deck.
                Given the space constraints of a generic left panel, showing ONE card at a time with arrows 
                or dots might be cleanest, or a vertical stack. 
                Using `framer-motion` for a nice horizontal slide.
             */}

                    <div className="flex h-full flex-col items-center justify-center">
                        <div className="relative h-full w-full max-w-sm">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={plans[activePlan].id}
                                    initial={{ opacity: 0, x: 50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50 }}
                                    transition={{ duration: 0.3, ease: "circOut" }}
                                    className="h-full w-full"
                                >
                                    <PriceCard
                                        plan={plans[activePlan]}
                                        billing={billingCycle}
                                    />
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Dots / Navigation */}
                        <div className="mt-6 flex justify-center gap-3">
                            {plans.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActivePlan(i)}
                                    className={`h-2 rounded-full transition-all ${activePlan === i ? 'w-8 bg-sky-500' : 'w-2 bg-slate-700 hover:bg-slate-600'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PriceCard({ plan, billing }: { plan: any, billing: 'monthly' | 'yearly' }) {
    const isYearly = billing === 'yearly';
    const price = isYearly ? plan.price.yearly : plan.price.monthly;
    const period = isYearly ? '/year' : '/mo';

    return (
        <div className={`relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-transform hover:scale-[1.02] ${plan.popular ? 'ring-1 ring-fuchsia-500/50' : ''
            }`}>
            {plan.popular && (
                <div className="absolute right-0 top-0 rounded-bl-xl bg-fuchsia-500/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-fuchsia-200">
                    Most Popular
                </div>
            )}

            <div className="mb-4 flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-${plan.color}-500/20 to-slate-900 border border-${plan.color}-500/30`}>
                    <plan.icon className={`h-6 w-6 text-${plan.color}-400`} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                    <p className="text-xs text-slate-400">{plan.description}</p>
                </div>
            </div>

            <div className="mb-6">
                <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-white">${price}</span>
                    <span className="text-sm font-medium text-slate-500">{period}</span>
                </div>
                {isYearly && (
                    <p className="mt-1 text-xs font-semibold text-emerald-400">
                        Save ${(plan.price.monthly * 12) - plan.price.yearly} yearly
                    </p>
                )}
            </div>

            <ul className="mb-8 flex-1 space-y-3">
                {plan.features.map((feature: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                        <Check className={`h-4 w-4 shrink-0 text-${plan.color}-400`} />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>

            <button className={`group relative w-full overflow-hidden rounded-xl bg-gradient-to-r p-[1px] ${plan.id === 'pro'
                ? 'from-sky-500 via-fuchsia-500 to-indigo-500'
                : 'from-slate-700 to-slate-800'
                }`}>
                <div className="relative flex h-full w-full items-center justify-center rounded-[11px] bg-slate-950/90 px-4 py-3 text-sm font-semibold text-white transition group-hover:bg-slate-950/50">
                    {plan.id === 'pro' ? 'Get Started Now' : 'Choose Plan'}
                </div>
            </button>
        </div>
    );
}
