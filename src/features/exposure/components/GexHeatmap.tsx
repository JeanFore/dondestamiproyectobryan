import React, { useMemo } from 'react';
import { SpyGreeksResponse } from '../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';
import { format } from 'date-fns';
import GexProfileChart from './charts/GexProfileChart';
import GexHistoryChart from './charts/GexHistoryChart';
import GexLegend from './charts/GexLegend';

interface GexHeatmapProps {
    history: SpyGreeksResponse[];
    height?: number | string;
    showSpotPrice?: boolean;
}

// ---------------------------------------------------------------------
// REALISTIC MOCK DATA GENERATOR
// ---------------------------------------------------------------------
const generateRealisticMockData = (): SpyGreeksResponse[] => {
    try {
        const data: SpyGreeksResponse[] = [];
        const now = new Date();
        const startTime = new Date(now);
        startTime.setHours(9, 30, 0, 0);

        const basePrice = 5450;
        let currentPrice = basePrice;
        const ticks = 78;
        const callWall = basePrice + 30;
        const putWall = basePrice - 30;

        for (let i = 0; i < ticks; i++) {
            const time = new Date(startTime.getTime() + i * 5 * 60 * 1000);
            const noise = (Math.random() - 0.5) * 2;
            const trend = Math.sin(i / 10) * 2;
            currentPrice += noise + trend * 0.5;

            const strikes = [];
            for (let s = basePrice - 60; s <= basePrice + 60; s += 5) {
                const distCall = Math.abs(s - callWall);
                const callIntensity = Math.exp(-distCall / 10) * 50e6;

                const distPut = Math.abs(s - putWall);
                const putIntensity = Math.exp(-distPut / 10) * 50e6;

                const randomGex = (Math.random() - 0.5) * 5e6;
                let netGex = randomGex;
                if (distCall < 20) netGex += callIntensity;
                if (distPut < 20) netGex -= putIntensity;

                const spotDist = Math.abs(s - currentPrice);
                const gammaEffect = Math.exp(-spotDist / 50);
                netGex *= gammaEffect;

                strikes.push({
                    strike: s,
                    net_gex: netGex,
                    total_gamma: Math.abs(netGex),
                    call_oi: 1000,
                    put_oi: 1000
                });
            }

            data.push({
                id: i,
                symbol: 'SPX',
                spot_price: currentPrice,
                max_pain_strike: basePrice,
                total_net_gex: 0,
                created_at: time.toISOString(),
                strikes: strikes,
                max_pain_data: []
            });
        }
        return data;
    } catch (e) {
        console.error("Failed to generate mock data", e);
        return [];
    }
};

export default function GexHeatmap({ history, height = "100%", showSpotPrice = true }: GexHeatmapProps) {
    // FORCE MOCK DATA as requested by user
    const useMock = true;

    const dataToUse = useMemo(() => {
        if (!useMock && Array.isArray(history) && history.length > 0) return history;
        console.log("Using Realistic GEX Mock Data...");
        return generateRealisticMockData();
    }, [history, useMock]);

    // Compute shared constraints (Domain) AND Max Gex for Legend
    const { domainStr, minStrike, maxStrike, maxGexTotal } = useMemo(() => {
        if (!dataToUse || dataToUse.length === 0) return { domainStr: [], minStrike: 0, maxStrike: 0, maxGexTotal: 10 };

        const allStrikesSet = new Set<number>();
        let maxG = 0;

        dataToUse.forEach(d => {
            if (d.strikes) {
                d.strikes.forEach(s => {
                    allStrikesSet.add(s.strike);
                    if (Math.abs(s.net_gex) > maxG) maxG = Math.abs(s.net_gex);
                });
            }
        });

        const sortedStrikesNum = Array.from(allStrikesSet).sort((a, b) => a - b);
        const sortedStrikesStr = sortedStrikesNum.map(s => s.toString());

        return {
            domainStr: sortedStrikesStr,
            minStrike: sortedStrikesNum[0],
            maxStrike: sortedStrikesNum[sortedStrikesNum.length - 1],
            maxGexTotal: maxG > 0 ? maxG : 10
        };
    }, [dataToUse]);

    // Get latest snapshot for profile chart
    const latestSnapshot = useMemo(() => {
        return dataToUse.length > 0 ? dataToUse[dataToUse.length - 1] : undefined;
    }, [dataToUse]);

    if (!dataToUse || dataToUse.length === 0) {
        return (
            <FrameCard className="h-full flex items-center justify-center min-h-[300px]">
                <p className="text-muted-foreground">Initializing GEX Matrix...</p>
            </FrameCard>
        );
    }

    return (
        <FrameCard className="h-full flex flex-col min-h-[500px] w-full relative">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2 pointer-events-none">
                <h3 className="text-sm font-bold text-white/90 tracking-wider flex items-center bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
                    <span className="w-1.5 h-4 bg-purple-500 mr-2 rounded-sm shadow-[0_0_8px_#a855f7]"></span>
                    GAMMA EXPOSURE
                </h3>
                {useMock && <span className="text-[10px] text-yellow-500 bg-yellow-500/10 px-1 rounded border border-yellow-500/20">MOCK DATA MODE</span>}
            </div>

            <div className="flex-1 w-full bg-[#050505] rounded-xl overflow-hidden border border-white/5 flex flex-row">
                {/* Left Panel: Profile Chart (20% width) */}
                <div style={{ width: '20%', height: '100%', borderRight: '1px solid #333' }}>
                    <GexProfileChart
                        data={latestSnapshot}
                        domain={domainStr}
                    />
                </div>

                {/* Center Panel: Heatmap (72% width) */}
                <div style={{ width: '72%', height: '100%' }}>
                    <GexHistoryChart
                        history={dataToUse}
                        domain={domainStr}
                        minStrikeNum={minStrike}
                        maxStrikeNum={maxStrike}
                    />
                </div>

                {/* Right Panel: Separate Legend (8% width) */}
                <div style={{ width: '8%', height: '100%', borderLeft: '1px solid #222', backgroundColor: '#020202' }}>
                    {/* Padding matched to grid area approx */}
                    <div className="h-full w-full py-10 px-1">
                        <GexLegend min={-maxGexTotal} max={maxGexTotal} />
                    </div>
                </div>
            </div>
        </FrameCard>
    );
}