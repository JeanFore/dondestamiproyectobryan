import { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';
import { SpyGreeksResponse } from '../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';

interface HistoryChartProps {
    data: SpyGreeksResponse[];
}

export default function HistoryChart({ data }: HistoryChartProps) {
    const chartData = useMemo(() => {
        return data.map(d => ({
            time: new Date(d.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            netGex: d.total_net_gex / 1000000, // Millions
            price: d.spot_price
        })).reverse(); // Assuming API returns newest first
    }, [data]);

    return (
        <FrameCard className="h-[300px] flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-white tracking-wider flex items-center">
                    <span className="w-2 h-6 bg-blue-500 mr-2 rounded-sm shadow-[0_0_10px_#3b82f6]"></span>
                    INTRADAY HISTORY
                </h3>
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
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
                            interval="preserveStartEnd"
                        />
                        <YAxis
                            yAxisId="left"
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            label={{ value: 'Net GEX ($M)', angle: -90, position: 'insideLeft', fill: '#888', fontSize: 10 }}
                        />
                        <YAxis
                            yAxisId="right"
                            orientation="right"
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            domain={['auto', 'auto']}
                            label={{ value: 'Price', angle: 90, position: 'insideRight', fill: '#888', fontSize: 10 }}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                borderColor: '#333',
                                backdropFilter: 'blur(10px)',
                                borderRadius: '8px',
                                color: '#fff'
                            }}
                        />
                        <Legend />
                        <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="netGex"
                            stroke="#06b6d4"
                            strokeWidth={2}
                            dot={false}
                            name="Net GEX ($M)"
                        />
                        <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="price"
                            stroke="#facc15"
                            strokeWidth={2}
                            dot={false}
                            name="Spot Price"
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </FrameCard>
    );
}
