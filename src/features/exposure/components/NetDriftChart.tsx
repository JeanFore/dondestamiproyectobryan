import { useMemo, useState, useEffect } from 'react';
import {
    ComposedChart,
    Line,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';
import { NetDriftPoint, fetchSpyNetDrift } from '../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';
import { Move } from 'lucide-react';


export default function NetDriftChart({
    interval = 10000,
    isPolling = true,
    isEduMode = false,
    eduData = null
}: {
    interval?: number;
    isPolling?: boolean;
    isEduMode?: boolean;
    eduData?: any | null;
}) {
    const [data, setData] = useState<NetDriftPoint[]>([]);
    const [loading, setLoading] = useState(false);

    // Helper to format interval string for API
    const getIntervalString = (ms: number): string => {
        if (ms >= 60000) {
            return `${Math.floor(ms / 60000)}min`;
        }
        return `${Math.floor(ms / 1000)}sec`;
    };

    const fetchData = async () => {
        if (isEduMode) return; // Edu mode handled by effect below

        try {
            setLoading(true);
            const res = await fetchSpyNetDrift(getIntervalString(interval), 100);
            setData(res);
        } catch (error) {
            console.error("Failed to fetch net drift data", error);
        } finally {
            setLoading(false);
        }
    };

    // Effect for Edu Mode Mock Data
    useEffect(() => {
        if (isEduMode && eduData) {
            // Mock a "Golden Cross" scenario
            const points: NetDriftPoint[] = [];
            const now = Date.now();
            for (let i = 0; i < 20; i++) {
                const t = now - (20 - i) * 300000; // 5 min intervals
                // Calls start low, go high
                const callVal = 1000000 + (i * 200000);
                // Puts start high, go low
                const putVal = 4000000 - (i * 100000);

                points.push({
                    timestamp: new Date(t).toISOString(),
                    spot_price: 500 + (i * 0.5), // Price rising
                    call_value: callVal,
                    put_value: putVal,
                    call_volume: 1000,
                    put_volume: 1000
                });
            }
            setData(points);
        }
    }, [isEduMode, eduData]);

    // Initial Fetch & Interval Change
    useEffect(() => {
        if (!isEduMode) {
            fetchData();
        }
    }, [interval, isEduMode]);

    // Polling Effect
    useEffect(() => {
        if (!isPolling || isEduMode) return;

        const intervalId = setInterval(() => {
            fetchData();
        }, interval);

        return () => clearInterval(intervalId);
    }, [interval, isPolling, isEduMode]);

    const chartData = useMemo(() => {
        return data.map(d => ({
            time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            callValue: d.call_value, // In dollars
            putValue: d.put_value,     // In dollars
            price: d.spot_price,
            callVolume: d.call_volume,
            putVolume: d.put_volume
        }));
    }, [data]);

    const latest = data.length > 0 ? data[data.length - 1] : null;

    return (
        <FrameCard className="h-full flex flex-col relative group">
            <div className="flex justify-between items-center mb-4 px-2 drag-handle cursor-move active:cursor-grabbing">
                <div className="flex items-center gap-4">
                    <Move className="w-4 h-4 text-gray-500 mr-2" />
                    <h3 className="text-lg font-bold text-white tracking-wider flex items-center">
                        <span className="w-2 h-6 bg-purple-500 mr-2 rounded-sm shadow-[0_0_10px_#a855f7]"></span>
                        NET DRIFT (PREMIUM)
                    </h3>
                    {latest && (
                        <div className="flex items-center gap-4 text-xs font-mono">
                            <span className="text-green-400">Calls: ${(latest.call_value / 1000000).toFixed(2)}M</span>
                            <span className="text-red-400">Puts: ${(latest.put_value / 1000000).toFixed(2)}M</span>
                            <span className="text-blue-400">Und: ${latest.spot_price.toFixed(2)}</span>
                        </div>
                    )}
                </div>
                {loading && (
                    <div className="w-2 h-2 bg-cyan-500 rounded-full animate-ping" />
                )}
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                        data={chartData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                        <XAxis
                            dataKey="time"
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={30}
                        />
                        {/* Left Axis for Premium Values */}
                        <YAxis
                            yAxisId="left"
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
                            tickLine={false}
                            axisLine={false}
                        />
                        {/* Right Axis for Spot Price */}
                        <YAxis
                            yAxisId="right"
                            orientation="right"
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            domain={['auto', 'auto']}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(0, 0, 0, 0.9)',
                                borderColor: '#333',
                                backdropFilter: 'blur(10px)',
                                borderRadius: '8px',
                                color: '#fff'
                            }}
                            formatter={(value: any, name: string) => {
                                if (value === undefined || value === null) return ['N/A', name];
                                if (name === 'Spot Price') return [`$${Number(value).toFixed(2)}`, name];
                                return [`$${(Number(value) / 1000000).toFixed(2)}M`, name];
                            }}
                        />
                        <Legend />

                        <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="callValue"
                            stroke="#4ade80" // Green
                            strokeWidth={2}
                            dot={false}
                            name="Calls"
                        />
                        <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="putValue"
                            stroke="#f87171" // Red
                            strokeWidth={2}
                            dot={false}
                            name="Puts"
                        />
                        <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="price"
                            stroke="#60a5fa" // Blue
                            strokeWidth={2}
                            dot={false}
                            name="Spot Price"
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </FrameCard>
    );
}
