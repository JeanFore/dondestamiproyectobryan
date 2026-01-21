import { useEffect, useState, useRef, useMemo } from 'react';
import {
    fetchSpySnapshot,
    fetchSpyHistory,
    fetchSpyExpirations,
    fetchSpyNetDrift,
    fetchMaxPain,
    fetchEducationalData,
    EducationalResponse,
    SpyGreeksResponse,
    MaxPainResponse,
    NetDriftPoint
} from '../api/greeks';
import SpotPriceTicker from '../components/SpotPriceTicker';
import GexProfileChart from '../components/GexProfileChart';
import OpenInterestChart from '../components/OpenInterestChart';
import IntervalMapChart from '../components/IntervalMapChart';
import GexHeatmap from '../components/GexHeatmap';
import MaxPainChart from '../components/MaxPainChart';
import OptionDetailsModal from '../components/OptionDetailsModal';
import NetDriftChart from '../components/NetDriftChart';
import ExposureControls from '../components/ExposureControls';
import DraggableDashboard, { DEFAULT_LAYOUT } from '../components/DraggableDashboard';
import LayoutSettingsModal, { PANEL_LABELS } from '../components/LayoutSettingsModal';
import EducationalOverlay from '../components/EducationalOverlay';
import { Layout } from 'react-grid-layout';
import { RefreshCw } from 'lucide-react';

export default function ExposurePage() {
    // State for Controls
    const [intervalMs, setIntervalMs] = useState(10000);
    const [maxStrikes, setMaxStrikes] = useState(30);
    const [historyLimit, setHistoryLimit] = useState(20); // Visual limit (how many bars to show)
    const [isPolling, setIsPolling] = useState(true);

    const [expirations, setExpirations] = useState<string[]>([]);
    const [selectedExpiration, setSelectedExpiration] = useState<string | null>(null);

    const [snapshot, setSnapshot] = useState<SpyGreeksResponse | null>(null);
    const [fullHistory, setFullHistory] = useState<SpyGreeksResponse[]>([]); // Store raw history
    const [displayedHistory, setDisplayedHistory] = useState<SpyGreeksResponse[]>([]); // Store resampled history

    const [maxPainData, setMaxPainData] = useState<MaxPainResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedStrike, setSelectedStrike] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Layout State
    const [layout, setLayout] = useState<Layout[]>(DEFAULT_LAYOUT);
    const [visiblePanels, setVisiblePanels] = useState<Record<string, boolean>>({
        netDrift: true,
        gexProfile: true,
        openInterest: true,
        intervalMap: true,
        gexHeatmap: true,
        maxPain: true
    });
    const [isLayoutSettingsOpen, setIsLayoutSettingsOpen] = useState(false);

    // Educational Mode State
    const [isEduMode, setIsEduMode] = useState(false);
    const [eduData, setEduData] = useState<EducationalResponse | null>(null);

    const toggleEducation = async () => {
        if (!isEduMode) {
            // Activate
            if (!eduData) {
                try {
                    const data = await fetchEducationalData();
                    setEduData(data);
                } catch (e) {
                    console.error("Failed to fetch edu data", e);
                }
            }
            setIsEduMode(true);
            setIsPolling(false); // Pause polling while in learning mode
        } else {
            // Deactivate
            setIsEduMode(false);
            setIsPolling(true); // Resume polling
        }
    };

    // Helper to get explanation for a chart
    const getExplanation = (id: string) => {
        return eduData?.charts.find(c => c.id === id);
    };

    // Effective Data (Swap with Mock if Edu Mode)
    const effectiveSnapshot = isEduMode && eduData ? eduData.mock_data : snapshot;

    // For Interval Map in Edu Mode, we need a "fake" history to show the bubbles
    // We can just replicate the current mock snapshot a few times with slightly shifting timestamps
    // so the chart has something to render.
    const effectiveHistory = useMemo(() => {
        if (isEduMode && eduData) {
            const mockSnap = eduData.mock_data;
            // Create 10 points over last hour
            return Array.from({ length: 10 }).map((_, i) => ({
                ...mockSnap,
                id: 1000 + i,
                created_at: new Date(Date.now() - (10 - i) * 60000 * 5).toISOString(), // 5 min intervals
                // Maybe jitter spot price slightly so line isn't perfectly flat?
                spot_price: mockSnap.spot_price + (Math.sin(i) * 2)
            }));
        }
        return displayedHistory;
    }, [isEduMode, eduData, displayedHistory]);



    // Load Layout from LocalStorage on Mount
    useEffect(() => {
        const savedLayout = localStorage.getItem('exposure_dashboard_layout');
        const savedVisibility = localStorage.getItem('exposure_dashboard_visibility');

        if (savedLayout) {
            try {
                const parsed: Layout[] = JSON.parse(savedLayout);
                // Merge with default layout to ensure new panels appear
                const mergedLayout = [...parsed];
                DEFAULT_LAYOUT.forEach(defaultItem => {
                    if (!mergedLayout.find(item => item.i === defaultItem.i)) {
                        mergedLayout.push(defaultItem);
                    }
                });
                setLayout(mergedLayout);
            } catch (e) {
                console.error("Failed to parse saved layout", e);
                setLayout(DEFAULT_LAYOUT);
            }
        }

        if (savedVisibility) {
            try {
                const parsed = JSON.parse(savedVisibility);
                // Ensure all default keys exist
                const defaultKeys = Object.keys(visiblePanels);
                const mergedVisibility = { ...parsed };
                defaultKeys.forEach(key => {
                    if (mergedVisibility[key] === undefined) {
                        mergedVisibility[key] = true;
                    }
                });
                setVisiblePanels(mergedVisibility);
            } catch (e) {
                console.error("Failed to parse saved visibility", e);
            }
        }
    }, []);

    // Save Layout/Visibility Changes
    const handleLayoutChange = (newLayout: Layout[]) => {
        setLayout(newLayout);
        localStorage.setItem('exposure_dashboard_layout', JSON.stringify(newLayout));
    };

    const togglePanel = (panelId: string) => {
        setVisiblePanels(prev => {
            const next = { ...prev, [panelId]: !prev[panelId] };
            localStorage.setItem('exposure_dashboard_visibility', JSON.stringify(next));
            return next;
        });
    };

    const historyRef = useRef<SpyGreeksResponse[]>([]);

    // Fetch Expirations on Mount
    useEffect(() => {
        const loadExpirations = async () => {
            try {
                const dates = await fetchSpyExpirations('mock');
                setExpirations(dates);
                if (dates.length > 0) {
                    setSelectedExpiration(dates[0]);
                }
            } catch (error) {
                console.error("Failed to fetch expirations", error);
            }
        };
        loadExpirations();
    }, []);



    // Resample history based on selected interval (Clock-Aligned)
    const resampleHistory = (data: SpyGreeksResponse[], interval: number, limit: number) => {
        if (!data || data.length === 0) return [];

        // 1. Find the latest timestamp in the data
        const latestTs = data.reduce((max, item) => {
            const t = new Date(item.created_at).getTime();
            return isNaN(t) ? max : Math.max(max, t);
        }, 0);

        if (latestTs === 0) return [];

        // 2. Align anchor to the interval grid (e.g., 5:57 -> 5:55)
        // We use the latest data time as the reference point
        const anchorTime = Math.floor(latestTs / interval) * interval;

        const resampled: SpyGreeksResponse[] = [];
        const seenIds = new Set<string>();

        // 3. Generate target timestamps going backwards
        for (let i = 0; i < limit; i++) {
            const targetTime = anchorTime - (i * interval);

            // Find the closest data point to this target time
            // We allow a window of +/- interval/2 to find a matching point
            let closestItem: SpyGreeksResponse | null = null;
            let minDiff = Infinity;

            for (const item of data) {
                const t = new Date(item.created_at).getTime();
                if (isNaN(t)) continue;

                const diff = Math.abs(t - targetTime);

                // Check if it's within the "bucket" of this target
                // (closer to this target than any other target)
                if (diff <= interval / 2 && diff < minDiff) {
                    minDiff = diff;
                    closestItem = item;
                }
            }

            if (closestItem) {
                // Avoid duplicates (e.g. if data is sparse, one point might be closest to two targets? 
                // With interval/2 check, it shouldn't happen often, but good to be safe)
                const id = closestItem.created_at; // Use created_at as ID
                if (!seenIds.has(id)) {
                    resampled.push(closestItem);
                    seenIds.add(id);
                }
            }
        }

        // 4. Return sorted oldest to newest
        return resampled.sort((a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
    };

    const fetchInitialData = async () => {
        if (!selectedExpiration) return;
        try {
            // Fetch a large buffer of history to allow for resampling
            // limit=1000 to cover larger intervals (e.g. 1000 mins = ~16 hours)
            const [snapData, histData, maxPain] = await Promise.all([
                fetchSpySnapshot(maxStrikes, selectedExpiration),
                fetchSpyHistory(1000),
                fetchMaxPain()
            ]);


            setSnapshot(snapData);
            setFullHistory(histData);
            setMaxPainData(maxPain);
            historyRef.current = histData;
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    const pollSnapshot = async () => {
        if (!isPolling || !selectedExpiration) return;
        try {
            const [newSnapshot, newMaxPain] = await Promise.all([
                fetchSpySnapshot(maxStrikes, selectedExpiration),
                fetchMaxPain()
            ]);
            setSnapshot(newSnapshot);
            setMaxPainData(newMaxPain);



            setFullHistory(prev => {
                const newHistory = [...prev];
                const last = newHistory[newHistory.length - 1];

                // Only add if it's a new snapshot
                if (!last || newSnapshot.created_at !== last.created_at) {
                    newHistory.push(newSnapshot);
                    // Keep a large buffer
                    if (newHistory.length > 1000) {
                        newHistory.shift();
                    }
                }
                historyRef.current = newHistory;
                return newHistory;
            });
        } catch (error) {
            console.error("Failed to poll snapshot", error);
        }
    };

    // Update displayed history whenever fullHistory, interval, or limit changes
    useEffect(() => {
        const resampled = resampleHistory(fullHistory, intervalMs, historyLimit);
        setDisplayedHistory(resampled);
    }, [fullHistory, intervalMs, historyLimit]);

    // Initial Fetch (Triggered when expiration or maxStrikes changes)
    useEffect(() => {
        if (selectedExpiration) {
            fetchInitialData();
            // Also fetch net drift when interval changes explicitly
            // fetchNetDriftData(); // Moved to component
        }
    }, [maxStrikes, selectedExpiration, intervalMs]);

    // Polling Interval (Clock-Aligned)
    useEffect(() => {
        if (!isPolling || !selectedExpiration) return;

        let timeoutId: ReturnType<typeof setTimeout>;

        const scheduleNextPoll = () => {
            const now = Date.now();
            // Calculate time until next aligned interval
            // e.g. if interval is 5 min (300000ms), and it's 12:02:00 (120000ms past hour),
            // next tick is at 12:05:00.
            // remainder = 120000 % 300000 = 120000
            // delay = 300000 - 120000 = 180000 (3 mins)

            // Ensure we don't set a 0ms timeout if we are exactly on the dot (add a small buffer or just wait full interval)
            const delay = intervalMs - (now % intervalMs);

            // If delay is very small (e.g. < 100ms), we might have just executed or are slightly off.
            // To avoid rapid firing, we can add a small buffer or ensure minimum delay.
            // But for strict alignment, we want to hit the next mark.

            console.log(`[ExposurePage] Next poll in ${(delay / 1000).toFixed(1)}s`);

            timeoutId = setTimeout(() => {
                pollSnapshot();
                scheduleNextPoll(); // Schedule next one
            }, delay);
        };

        // Initial schedule
        scheduleNextPoll();

        return () => clearTimeout(timeoutId);
    }, [intervalMs, isPolling, maxStrikes, selectedExpiration]);

    const handleStrikeClick = (strike: number) => {
        setSelectedStrike(strike);
        setIsModalOpen(true);
    };

    if (loading && !snapshot) {
        return (
            <div className="flex items-center justify-center h-screen bg-black text-cyan-500">
                <RefreshCw className="w-8 h-8 animate-spin mr-2" />
                <span className="font-mono tracking-widest">INITIALIZING HFT FEED...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black p-6 space-y-6 overflow-x-hidden">
            {/* GLOBAL HEADER */}
            <header className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-6">
                    <SpotPriceTicker interval={intervalMs} isPolling={isPolling} />

                    {snapshot && (
                        <>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Net GEX</span>
                                <span className={`text-xl font-mono font-bold ${snapshot.total_net_gex >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    ${(snapshot.total_net_gex / 1000000).toFixed(2)}M
                                </span>
                            </div>

                            <div className="h-8 w-px bg-white/10" />

                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Max Pain</span>
                                <span className="text-xl font-mono font-bold text-red-400">
                                    ${snapshot.max_pain_strike}
                                </span>
                            </div>
                        </>
                    )}

                    {/* CONTROLS - Now inline */}
                    <div className="h-8 w-px bg-white/10 hidden md:block" />

                    <ExposureControls
                        interval={intervalMs}
                        setInterval={setIntervalMs}
                        maxStrikes={maxStrikes}
                        setMaxStrikes={setMaxStrikes}
                        historyLimit={historyLimit}
                        setHistoryLimit={setHistoryLimit}
                        isPolling={isPolling}
                        setIsPolling={setIsPolling}
                        onRefresh={pollSnapshot}
                        expirations={expirations}
                        selectedExpiration={selectedExpiration}
                        onExpirationChange={setSelectedExpiration}
                        onLayoutSettings={() => setIsLayoutSettingsOpen(true)}
                        isEduMode={isEduMode}
                        onToggleEducation={toggleEducation}
                    />
                </div>

                <div className="flex items-center gap-2">
                    <span className={`flex h-2 w-2 rounded-full ${isPolling ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                    <span className={`text-xs font-mono ${isPolling ? 'text-green-500' : 'text-red-500'}`}>
                        {isPolling ? 'SYSTEM ONLINE' : 'FEED PAUSED'}
                    </span>
                </div>
            </header>

            {/* MAIN GRID */}
            {effectiveSnapshot && (
                <DraggableDashboard
                    layout={layout}
                    onLayoutChange={handleLayoutChange}
                    className="mb-8"
                >
                    {/* PANEL A: NET DRIFT */}
                    {visiblePanels.netDrift && (
                        <div key="netDrift">
                            <div className="relative h-full w-full">
                                <NetDriftChart
                                    interval={intervalMs}
                                    isPolling={isPolling}
                                    isEduMode={isEduMode}
                                    eduData={eduData}
                                />
                                <EducationalOverlay
                                    isVisible={isEduMode}
                                    explanation={getExplanation("net_drift")}
                                />
                            </div>
                        </div>
                    )}

                    {/* PANEL B: NET GEX PROFILE */}
                    {visiblePanels.gexProfile && (
                        <div key="gexProfile">
                            <div className="relative h-full w-full">
                                <GexProfileChart
                                    data={effectiveSnapshot.strikes}
                                    spotPrice={effectiveSnapshot.spot_price}
                                    onStrikeClick={handleStrikeClick}
                                />
                                <EducationalOverlay
                                    isVisible={isEduMode}
                                    explanation={getExplanation("net_gex")}
                                />
                            </div>
                        </div>
                    )}

                    {/* PANEL C: OPEN INTEREST */}
                    {visiblePanels.openInterest && (
                        <div key="openInterest">
                            <div className="relative h-full w-full">
                                <OpenInterestChart data={effectiveSnapshot.strikes} />
                                <EducationalOverlay
                                    isVisible={isEduMode}
                                    explanation={getExplanation("open_interest")}
                                />
                            </div>
                        </div>
                    )}
                    {/* PANEL D: INTERVAL MAP */}
                    {visiblePanels.intervalMap && (
                        <div key="intervalMap">
                            <div className="relative h-full w-full">
                                <IntervalMapChart history={effectiveHistory} />
                                <EducationalOverlay
                                    isVisible={isEduMode}
                                    explanation={getExplanation("interval_map")}
                                />
                            </div>
                        </div>
                    )}

                    {visiblePanels.maxPain && (
                        <div key="maxPain">
                            <div className="relative h-full w-full">
                                <MaxPainChart
                                    data={isEduMode && eduData ? eduData.mock_data.max_pain_data : (maxPainData?.curve_data || [])}
                                    currentMaxPain={isEduMode && eduData ? eduData.mock_data.max_pain_strike : (maxPainData?.max_pain_strike || 0)}
                                />
                                <EducationalOverlay
                                    isVisible={isEduMode}
                                    explanation={getExplanation("max_pain_curve")}
                                />
                            </div>
                        </div>
                    )}

                    {visiblePanels.gexHeatmap && (
                        <div key="gexHeatmap">
                            <div className="relative h-full w-full">
                                <GexHeatmap
                                    history={effectiveHistory}
                                />
                                <EducationalOverlay
                                    isVisible={isEduMode}
                                    explanation={getExplanation("gex_heatmap")} // "gex_heatmap" might not exist in mock data yet, need to add to check
                                />
                            </div>
                        </div>
                    )}
                </DraggableDashboard>
            )
            }

            <LayoutSettingsModal
                isOpen={isLayoutSettingsOpen}
                onClose={() => setIsLayoutSettingsOpen(false)}
                visiblePanels={visiblePanels}
                togglePanel={togglePanel}
            />

            <OptionDetailsModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                strike={selectedStrike}
            />
        </div >
    );
}
