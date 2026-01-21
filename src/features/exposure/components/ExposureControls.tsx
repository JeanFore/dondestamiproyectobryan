import { Calendar, Clock, Activity, BarChart2, ChevronDown, Settings, GraduationCap } from 'lucide-react';
import FrameCard from '@/features/analytics/components/FrameCard';

interface ExposureControlsProps {
    interval: number;
    setInterval: (val: number) => void;
    maxStrikes: number;
    setMaxStrikes: (val: number) => void;
    historyLimit: number;
    setHistoryLimit: (val: number) => void;
    isPolling: boolean;
    setIsPolling: (val: boolean) => void;
    onRefresh: () => void;
    expirations: string[];
    selectedExpiration: string | null;
    onExpirationChange: (date: string) => void;
    onLayoutSettings: () => void;
    isEduMode: boolean;
    onToggleEducation: () => void;
}

export default function ExposureControls({
    interval,
    setInterval,
    maxStrikes,
    setMaxStrikes,
    historyLimit,
    setHistoryLimit,
    isPolling,
    setIsPolling,
    onRefresh,
    expirations,
    selectedExpiration,
    onExpirationChange,
    onLayoutSettings,
    isEduMode,
    onToggleEducation
}: ExposureControlsProps) {
    // Helper function to format date from YYYYMMDD to readable format
    const formatExpiration = (dateStr: string): string => {
        if (!dateStr || dateStr.length !== 8) return dateStr;

        const year = dateStr.substring(0, 4);
        const month = dateStr.substring(4, 6);
        const day = dateStr.substring(6, 8);

        const date = new Date(`${year}-${month}-${day}`);
        if (isNaN(date.getTime())) return dateStr;

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="flex flex-wrap items-center gap-3">
            {/* Expiration Selector */}
            <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#2A2A2A] text-white hover:bg-[#333] transition-colors border border-white/5">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-bold">{selectedExpiration ? formatExpiration(selectedExpiration) : 'Select Expiration'}</span>
                    <ChevronDown className="w-3 h-3 ml-1 opacity-70" />
                </button>

                {/* Dropdown */}
                <div className="absolute top-full left-0 mt-2 w-40 bg-[#1A1A1A] border border-white/10 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden max-h-60 overflow-y-auto">
                    {expirations.map((date) => (
                        <button
                            key={date}
                            onClick={() => onExpirationChange(date)}
                            className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-white/5 ${selectedExpiration === date ? 'text-cyan-500' : 'text-gray-400'}`}
                        >
                            {formatExpiration(date)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Interval Selector */}
            <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0052CC] text-white hover:bg-[#0060F0] transition-colors shadow-[0_0_10px_rgba(0,82,204,0.3)]">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-bold">
                        {interval / 1000 >= 60 ? `${interval / 60000} Min` : `${interval / 1000} Sec`}
                    </span>
                    <ChevronDown className="w-3 h-3 ml-1 opacity-70" />
                </button>

                {/* Dropdown */}
                <div className="absolute top-full left-0 mt-2 w-32 bg-[#1A1A1A] border border-white/10 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                    {[5000, 10000, 30000, 60000, 300000, 600000, 900000, 1800000, 3600000].map((ms) => (
                        <button
                            key={ms}
                            onClick={() => setInterval(ms)}
                            className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-white/5 ${interval === ms ? 'text-cyan-500' : 'text-gray-400'}`}
                        >
                            {ms >= 3600000 ? `${ms / 3600000} Hr` : ms >= 60000 ? `${ms / 60000} Min` : `${ms / 1000} Sec`}
                        </button>
                    ))}
                </div>
            </div>

            {/* Strikes Selector */}
            <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0052CC] text-white hover:bg-[#0060F0] transition-colors shadow-[0_0_10px_rgba(0,82,204,0.3)]">
                    <Activity className="w-4 h-4" />
                    <span className="text-sm font-bold">{maxStrikes} Strikes</span>
                    <ChevronDown className="w-3 h-3 ml-1 opacity-70" />
                </button>

                {/* Dropdown */}
                <div className="absolute top-full left-0 mt-2 w-32 bg-[#1A1A1A] border border-white/10 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                    {[10, 20, 30, 50, 100].map((val) => (
                        <button
                            key={val}
                            onClick={() => setMaxStrikes(val)}
                            className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-white/5 ${maxStrikes === val ? 'text-cyan-500' : 'text-gray-400'}`}
                        >
                            {val} Strikes
                        </button>
                    ))}
                </div>
            </div>

            {/* Metric Selector (Visual only for now or toggle) */}
            <button className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0052CC] text-white hover:bg-[#0060F0] transition-colors shadow-[0_0_10px_rgba(0,82,204,0.3)]">
                <BarChart2 className="w-4 h-4" />
                <span className="text-sm font-bold">Gamma (GEX)</span>
            </button>

            {/* Layout Settings Button */}
            <button
                onClick={onLayoutSettings}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-[#2A2A2A] text-gray-400 hover:text-white hover:bg-[#333] transition-colors border border-white/5"
                title="Layout Settings"
            >
                <Settings className="w-4 h-4" />
            </button>

            <div className="h-6 w-px bg-white/10 mx-1" />

            {/* EDUCATIONAL MODE TOGGLE */}
            <button
                onClick={onToggleEducation}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full transition-all duration-300 border ${isEduMode
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                    : 'bg-[#2A2A2A] text-gray-400 hover:bg-[#333] border-white/5'
                    }`}
            >
                <GraduationCap className={`w-4 h-4 ${isEduMode ? 'animate-bounce' : ''}`} />
                <span className="text-sm font-bold">Learn</span>
            </button>
        </div>
    );
}
