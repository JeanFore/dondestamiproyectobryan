import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { SpyGreeksResponse } from '../../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';

interface GexProfileChartProps {
    data: SpyGreeksResponse | undefined;
    domain: string[]; // [minStrike, maxStrike] as strings for category axis
    height?: number | string;
}

export default function GexProfileChart({ data, domain, height = "100%" }: GexProfileChartProps) {
    const chartOption = useMemo(() => {
        if (!data || !data.strikes) return {};

        const barData: any[] = [];
        data.strikes.forEach(s => {
            barData.push([s.net_gex, s.strike.toString()]);
        });

        return {
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'cross' },
                backgroundColor: 'rgba(0,0,0,0.9)',
                borderColor: '#333',
                textStyle: { color: '#eee' },
                formatter: (params: any) => {
                    if (!Array.isArray(params)) return '';
                    let res = `<div>Strike: ${params[0].axisValueLabel}</div>`;
                    params.forEach((item: any) => {
                        const val = item.data;
                        res += `<div style="color:${item.color}">GEX: ${(val[0] / 1e6).toFixed(2)}M</div>`;
                    });
                    return res;
                }
            },
            backgroundColor: 'transparent',
            grid: {
                left: 60, // Space for Strike Price Label
                right: 10,
                top: 30, // Space for title/visualMap if shared (or just padding)
                bottom: 40,
                containLabel: true
            },
            xAxis: {
                type: 'value',
                position: 'bottom',
                name: 'Gamma ($M)',
                nameLocation: 'middle',
                nameGap: 30,
                nameTextStyle: { color: '#888', fontSize: 10 },
                axisLabel: {
                    show: true,
                    color: '#888',
                    fontSize: 10,
                    formatter: (val: number) => {
                        if (val === 0) return '0';
                        return (val / 1e6).toFixed(0);
                    },
                    interval: 'auto',
                    hideOverlap: true
                },
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: '#333',
                        type: 'dashed'
                    }
                },
                axisLine: {
                    show: true,
                    lineStyle: { color: '#fff' }
                },
                axisTick: { show: true, lineStyle: { color: '#fff' } }
            },
            yAxis: {
                type: 'category',
                data: domain, // Use shared domain for alignment
                name: 'Strike Price',
                nameLocation: 'middle',
                nameGap: 50,
                nameRotate: 90,
                nameTextStyle: { color: '#ccc', fontWeight: 'bold' },
                axisLabel: {
                    color: '#ccc',
                    fontSize: 11,
                    fontWeight: 'bold'
                },
                splitLine: { show: false },
                axisTick: { show: false },
                axisLine: { show: false }
            },
            series: [
                {
                    name: 'GEX Profile',
                    type: 'bar',
                    data: barData,
                    itemStyle: {
                        color: (params: any) => {
                            const val = params.data[0];
                            return val >= 0 ? '#00eebb' : '#ff0050';
                        }
                    },
                    animation: false,
                    barWidth: '70%'
                }
            ]
        };
    }, [data, domain]);

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ReactECharts
                option={chartOption}
                style={{ height: '100%', width: '100%' }}
                theme="dark"
                notMerge={true}
                lazyUpdate={true}
            />
        </div>
    );
}
