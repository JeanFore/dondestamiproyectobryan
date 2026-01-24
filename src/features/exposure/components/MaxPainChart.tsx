import { useMemo } from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine
} from 'recharts';
import { MaxPainData } from '../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';
import { Move } from 'lucide-react';

interface MaxPainChartProps {
    data: MaxPainData[];
    currentMaxPain: number;
}

export default function MaxPainChart({ data, currentMaxPain }: MaxPainChartProps) {
    const chartData = useMemo(() => {
        if (!data) return [];
        return data.map(d => ({
            ...d,
            formattedValue: d.cash_value / 1000000 // Millions
        }));
    }, [data]);

    if (!data || data.length === 0) {
        return (
            <FrameCard className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">No Max Pain data available</p>
            </FrameCard>
        );
    }

    return (
        <FrameCard className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4 drag-handle cursor-move active:cursor-grabbing">
                <div className="flex items-center">
                    <Move className="w-4 h-4 text-gray-500 mr-2" />
                    <h3 className="text-lg font-bold text-white tracking-wider flex items-center">
                        <span className="w-2 h-6 bg-red-500 mr-2 rounded-sm shadow-[0_0_10px_#ef4444]"></span>
                        MAX PAIN CURVE
                    </h3>
                </div>
                <span className="text-xs text-muted-foreground font-mono">($ Millions)</span>
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={chartData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                        <defs>
                            <linearGradient id="colorPain" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                        <XAxis
                            dataKey="strike"
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                borderColor: '#333',
                                backdropFilter: 'blur(10px)',
                                borderRadius: '8px',
                                color: '#fff'
                            }}
                            formatter={(value: any) => {
                                if (value === undefined || value === null) return ['N/A', 'Intrinsic Value'];
                                return [`$${Number(value).toFixed(2)}M`, 'Intrinsic Value'];
                            }}
                        />
                        <ReferenceLine x={currentMaxPain} stroke="#fff" strokeDasharray="3 3" label={{ position: 'top', value: 'MAX PAIN', fill: '#fff', fontSize: 10 }} />
                        <Area
                            type="monotone"
                            dataKey="formattedValue"
                            stroke="#ef4444"
                            fillOpacity={1}
                            fill="url(#colorPain)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </FrameCard>
    );
}
