import { useAuth } from '@/core/store/auth.slice';
import { User, Mail, Shield, LogOut } from 'lucide-react';
import { useLoader } from '@/context/LoaderContext';
import { useEffect } from 'react';
import { UserProfileForm } from '@/features/user/components/UserProfileForm';
import { UserRecommendationsWidget } from '@/features/user/components/UserRecommendationsWidget';

export default function UserPage() {
    const user = useAuth(s => s.user);
    const logout = useAuth(s => s.logout);
    const { startLoading, stopLoading } = useLoader();

    // Simulate loading for visual consistency
    useEffect(() => {
        startLoading('user-profile');
        const timer = setTimeout(() => stopLoading('user-profile'), 500);
        return () => {
            clearTimeout(timer);
            stopLoading('user-profile');
        };
    }, [startLoading, stopLoading]);

    if (!user) return null;

    return (
        <div className="mx-auto max-w-[1600px] space-y-6 p-6">
            <header>
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-muted-foreground">
                    Profile
                </p>
                <h1 className="text-3xl font-semibold text-foreground">User Settings</h1>
                <p className="text-sm text-muted-foreground">
                    Manage your account preferences and session.
                </p>
            </header>

            <div className="grid gap-6 xl:grid-cols-[350px_1fr_1fr] xl:items-start">
                {/* Column 1: Profile Card */}
                <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/50 backdrop-blur-sm">
                    {/* Banner */}
                    <div className="h-32 w-full bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20" />

                    <div className="px-8 pb-8">
                        {/* Avatar */}
                        <div className="-mt-12 mb-6 flex h-24 w-24 items-center justify-center rounded-full border-4 border-slate-950 bg-slate-900 text-slate-400 shadow-xl">
                            <User className="h-10 w-10" />
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                        <User className="h-3 w-3" />
                                        Username
                                    </label>
                                    <p className="text-lg font-medium text-white">{user.username}</p>
                                </div>

                                <div className="space-y-1">
                                    <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                        <Mail className="h-3 w-3" />
                                        Email
                                    </label>
                                    <p className="text-lg font-medium text-white">{user.email}</p>
                                </div>

                                <div className="space-y-1">
                                    <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                        <Shield className="h-3 w-3" />
                                        Status
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <span className={`inline-flex h-2 w-2 rounded-full ${user.active ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                        <p className="text-lg font-medium text-white capitalize">{user.status}</p>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                        ID
                                    </label>
                                    <p className="font-mono text-sm text-slate-400">#{user.id}</p>
                                </div>
                            </div>

                            <div className="border-t border-white/5 pt-6">
                                <button
                                    onClick={() => logout({ callApi: true })}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20 hover:text-red-300"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Column 2: Trading Profile Form */}
                <UserProfileForm />

                {/* Column 3: AI Recommendations */}
                <UserRecommendationsWidget />
            </div>
        </div>
    );
}
