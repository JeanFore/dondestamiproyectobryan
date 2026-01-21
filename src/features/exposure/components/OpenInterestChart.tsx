import { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';
import { StrikeGexData } from '../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';
import { Move } from 'lucide-react';

interface OpenInterestChartProps {
    data: StrikeGexData[];
}

export default function OpenInterestChart({ data }: OpenInterestChartProps) {
    if (!data || data.length === 0) {
        return (
            <FrameCard className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">No OI data available</p>
            </FrameCard>
        );
    }

    return (
        <FrameCard className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4 drag-handle cursor-move active:cursor-grabbing">
                <div className="flex items-center">
                    <Move className="w-4 h-4 text-gray-500 mr-2" />
                    <h3 className="text-lg font-bold text-white tracking-wider flex items-center">
                        <span className="w-2 h-6 bg-purple-500 mr-2 rounded-sm shadow-[0_0_10px_#a855f7]"></span>
                        OPEN INTEREST
                    </h3>
                </div>
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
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
                            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                            contentStyle={{
                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                borderColor: '#333',
                                backdropFilter: 'blur(10px)',
                                borderRadius: '8px',
                                color: '#fff'
                            }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '10px' }} />
                        <Bar dataKey="call_oi" name="Call OI" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                        <Bar dataKey="put_oi" name="Put OI" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </FrameCard>
    );
}
