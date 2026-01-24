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
            className="mobile-device cursor-pointer z-50 pointer-events-auto"
            style={{ '--accent': '#22d3ee' } as React.CSSProperties}
            onClick={handleRedirect}
        >
            {/* Bezel / Hardware */}
            <div className="mobile-notch"></div>

            {/* Screen Content */}
            <div className="mobile-screen relative">
                {/* Status Bar Mockup */}
                <div className="flex justify-between px-6 pt-2 pb-1 text-[10px] items-center text-white/50 font-mono">
                    <span>9:41</span>
                    <div className="flex gap-1">
                        <span className="w-3 h-3 bg-white/20 rounded-full"></span>
                        <span className="w-3 h-3 bg-white/20 rounded-full"></span>
                    </div>
                </div>

                {/* App Content */}
                <div className="flex-1 flex flex-col p-6 pt-8">
                    <div className="mb-6 flex items-center justify-between">
                        <span className="font-mono text-cyan-400 text-xs tracking-wider">SYS.ACCESS</span>
                        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                    </div>

                    <div className="flex border-b border-white/10 mb-8" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setIsLogin(true)}
                            className={`flex-1 py-3 font-mono text-xs transition-colors ${isLogin ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-white/30 hover:text-white/50'}`}
                        >
                            LOGIN
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsLogin(false)}
                            className={`flex-1 py-3 font-mono text-xs transition-colors ${!isLogin ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-white/30 hover:text-white/50'}`}
                        >
                            REGISTER
                        </button>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <div className="w-8 h-8 rounded-full bg-cyan-900/30 flex items-center justify-center border border-cyan-500/20 mb-2">
                                <div className="w-4 h-4 bg-cyan-500 rounded-full opacity-50"></div>
                            </div>
                            <h2 className="text-2xl font-bold text-white tracking-tight">
                                {isLogin ? 'Welcome Back' : 'Join the Grid'}
                            </h2>
                            <p className="text-white/40 text-xs leading-relaxed">
                                Secure connection required for capital allocation.
                            </p>
                        </div>

                        <div className="space-y-3 pointer-events-none opacity-50">
                            <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-xs text-white/50 font-mono">
                                guest_user@grid.sys
                            </div>
                            <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-xs text-white/50 font-mono">
                                ••••••••••••
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleRedirect}
                            className="mt-4 w-full bg-cyan-500 text-black font-bold py-4 rounded-xl text-sm hover:bg-cyan-400 transition-transform active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.3)] z-50 pointer-events-auto"
                        >
                            {isLogin ? 'Enter System' : 'Create Identity'}
                        </button>
                    </div>

                    <div className="mt-auto pt-6 flex justify-center text-[10px] text-white/20 font-mono">
                        SECURED BY ADRIFT.BIO
                    </div>
                </div>
            </div>

            {/* Home Bar */}
            <div className="mobile-home-bar"></div>
        </div>
    );
}
