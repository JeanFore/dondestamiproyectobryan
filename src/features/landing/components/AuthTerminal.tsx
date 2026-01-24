import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthTerminal() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);

    const handleRedirect = (e: React.MouseEvent | React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        navigate('/login');
    };

    return (
        <div
            className="card-glitch cursor-pointer z-50 pointer-events-auto"
            style={{ width: '400px', minHeight: '500px', '--accent': '#22d3ee' } as React.CSSProperties}
            onClick={handleRedirect}
        >
            <div className="card-header-glitch">
                <span className="card-id">SYS.ACCESS_CONTROL</span>
                <div className="w-2.5 h-2.5 bg-cyan-400 animate-pulse"></div>
            </div>

            <div className="flex-1 flex flex-col gap-6 relative z-10">
                <div className="flex border-b border-white/10" onClick={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        onClick={() => setIsLogin(true)}
                        className={`flex-1 py-2 font-mono text-sm transition-colors ${isLogin ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-white/40 hover:text-white/70'
                            }`}
                    >
                        // LOGIN
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsLogin(false)}
                        className={`flex-1 py-2 font-mono text-sm transition-colors ${!isLogin ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-white/40 hover:text-white/70'
                            }`}
                    >
                        // REGISTER
                    </button>
                </div>

                <div className="flex flex-col gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-mono text-white/60">ID_REF (EMAIL)</label>
                        <div className="w-full bg-black/50 border border-white/20 p-3 text-white font-mono text-sm opacity-70">
                            guest_user@grid.sys
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-mono text-white/60">SECRET_KEY</label>
                        <div className="w-full bg-black/50 border border-white/20 p-3 text-white font-mono text-sm opacity-70">
                            ••••••••••••
                        </div>
                    </div>

                    {!isLogin && (
                        <div className="text-xs text-yellow-500/80 font-mono border border-yellow-500/20 p-2 bg-yellow-500/5">
                            WARNING: RESIDENCY REQUIRED FOR CAPITAL ALLOCATION.
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleRedirect}
                        className="mt-4 cursor-pointer relative w-full overflow-hidden bg-cyan-500/10 border border-cyan-500/50 p-3 text-cyan-400 font-mono text-sm tracking-wider hover:bg-cyan-500/20 transition-all z-50"
                    >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                            [{isLogin ? 'ESTABLISH LINK' : 'MINT IDENTITY'}]
                            <span className="group-hover:translate-x-1 transition-transform">&gt;&gt;</span>
                        </span>
                        <div className="absolute inset-0 bg-cyan-500/10 translate-y-full hover:translate-y-0 transition-transform duration-300"></div>
                    </button>
                </div>
            </div>

            <div className="card-footer-glitch mt-6">
                <span>SECURE_Connection: TRUE</span>
                <span>ENC: AES-256</span>
            </div>
        </div>
    );
}
