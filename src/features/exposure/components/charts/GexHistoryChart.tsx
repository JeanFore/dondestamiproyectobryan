import React, { useMemo, useRef, useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { SpyGreeksResponse } from '../../api/greeks';
import { format } from 'date-fns';
import * as echarts from 'echarts';

interface GexHistoryChartProps {
    history: SpyGreeksResponse[];
    domain: string[]; // [minStrike ... maxStrike] sorted strings
    minStrikeNum: number;
    maxStrikeNum: number;
    height?: number | string;
}

export default function GexHistoryChart({ history, domain, minStrikeNum, maxStrikeNum, height = "100%" }: GexHistoryChartProps) {
    const chartOption = useMemo(() => {
        if (!history || history.length === 0) return {};

        const times: string[] = [];
        const timeToIndex = new Map<string, number>();
        history.forEach((d) => {
            if (!d.created_at) return;
            const t = format(new Date(d.created_at), 'HH:mm');
            if (!timeToIndex.has(t)) {
                timeToIndex.set(t, times.length);
                times.push(t);
            }
        });

        const strikeToIndex = new Map<string, number>();
        domain.forEach((s, i) => strikeToIndex.set(s, i));

        const heatmapData: any[] = [];
        const spotData: any[] = [];
        let maxGexAbs = 0;

        history.forEach((d) => {
            if (!d.created_at) return;
            const t = format(new Date(d.created_at), 'HH:mm');
            const timeIndex = timeToIndex.get(t);
            if (timeIndex === undefined) return;

            spotData.push([t, d.spot_price]);

            if (d.strikes) {
                d.strikes.forEach(s => {
                    const strikeStr = s.strike.toString();
                    const strikeIndex = strikeToIndex.get(strikeStr);
                    if (strikeIndex !== undefined) {
                        heatmapData.push([timeIndex, strikeIndex, s.net_gex]);
                        if (Math.abs(s.net_gex) > maxGexAbs) maxGexAbs = Math.abs(s.net_gex);
                    }
                });
            }
        });

        if (maxGexAbs === 0) maxGexAbs = 10;

        return {
            tooltip: {
                trigger: 'axis',
                appendToBody: true,
                confine: true,
                axisPointer: {
                    type: 'line',
                    lineStyle: { color: 'rgba(255, 255, 255, 0.5)', width: 1, type: 'dashed' }
                },
                backgroundColor: 'rgba(10, 10, 10, 0.95)',
                borderColor: '#333',
                borderWidth: 1,
                padding: 10,
                textStyle: { color: '#eee', fontSize: 12 },
                formatter: (params: any) => {
                    if (!Array.isArray(params)) return '';

                    let res = `<div style="font-weight:bold; margin-bottom:5px; border-bottom:1px solid #444; padding-bottom:3px;">${params[0].axisValueLabel || ''}</div>`;

                    params.forEach((item: any) => {
                        if (item.seriesName === 'Spot') {
                            const val = item.data;
                            res += `<div style="color:${item.color}; font-weight:bold;">Spot: ${val[1]?.toFixed(2)}</div>`;
                        }
                    });

                    res += `<div style="margin-top:5px; font-size:10px; color:#aaa;">Top Levels:</div>`;

                    let count = 0;
                    params.forEach((item: any) => {
                        if (item.seriesName === 'GEX Density') {
                            const val = item.data;
                            const gex = val[2];
                            if (Math.abs(gex) > maxGexAbs * 0.05 && count < 10) {
                                const strike = domain[val[1]];
                                const color = gex > 0 ? '#00ccff' : '#ff0050';
                                res += `<div style="color:${color}">Strike ${strike}: ${(gex / 1e6).toFixed(2)}M</div>`;
                                count++;
                            }
                        }
                    });

                    if (count === 0) res += `<div style="color:#555; italic">No significant gamma</div>`;

                    return res;
                }
            },
            backgroundColor: 'transparent',
            grid: {
                left: 60,
                right: 20,
                top: 40,
                bottom: 40,
                containLabel: false
            },
            xAxis: {
                type: 'category',
                data: times,
                scale: true,
                boundaryGap: false,
                name: 'Time (EST)',
                nameLocation: 'middle',
                nameGap: 30,
                nameTextStyle: { color: '#888', fontSize: 10 },
                axisLine: { lineStyle: { color: '#333' } },
                axisLabel: { color: '#666', fontSize: 10 },
                splitLine: { show: false }
            },
            yAxis: [
                {
                    type: 'category',
                    data: domain,
                    scale: true,
                    axisLabel: { show: false },
                    splitLine: {
                        show: true,
                        interval: 0,
                        lineStyle: { color: '#222', type: 'dotted', opacity: 0.3 }
                    },
                    axisTick: { show: false },
                    axisLine: { show: false }
                },
                {
                    type: 'value',
                    min: minStrikeNum,
                    max: maxStrikeNum,
                    name: 'Spot Price',
                    nameRotate: 90,
                    nameLocation: 'middle',
                    nameGap: 40,
                    nameTextStyle: { color: '#00ccff', fontWeight: 'bold' },
                    position: 'left',
                    offset: 0,
                    axisLabel: { color: '#00ccff', formatter: (v: number) => v.toFixed(0) },
                    splitLine: { show: false }
                }
            ],
            visualMap: {
                type: 'continuous',
                min: -maxGexAbs,
                max: maxGexAbs,
                calculable: false,
                show: false,
                dimension: 2,
                inRange: {
                    color: [
                        '#ff0050', '#a80035', '#000000', '#001133', '#00ccff'
                    ]
                }
            },
            series: [
                {
                    name: 'GEX Density',
                    type: 'custom',
                    yAxisIndex: 0,
                    data: heatmapData,
                    renderItem: (params: any, api: any) => {
                        const xValue = api.value(0);
                        const yValue = api.value(1);
                        const point = api.coord([xValue, yValue]);
                        const size = api.size([1, 1]);
                        const color = api.visual('color');

                        // AGGRESSIVE SMOOTHING
                        // 1. Overlap cells (size * 1.2) to close gaps
                        // 2. Add Shadow Blur to diffuse edges
                        const style = api.style({
                            fill: color,
                            stroke: 'none',
                            lineWidth: 0,
                            shadowBlur: 10,  // Heavy blur
                            shadowColor: color, // Glow with same color
                        });

                        return {
                            type: 'rect',
                            shape: {
                                x: point[0] - size[0] / 2,
                                y: point[1] - size[1] / 2,
                                width: size[0] * 1.2,
                                height: size[1] * 1.2
                            },
                            style: style
                        };
                    },
                    animation: false,
                    large: true,
                },
                {
                    name: 'Spot',
                    type: 'line',
                    yAxisIndex: 1,
                    data: spotData,
                    showSymbol: false,
                    lineStyle: {
                        color: '#fff',
                        width: 2,
                        shadowBlur: 3,
                        shadowColor: '#000'
                    },
                    z: 10,
                    animation: false
                }
            ]
        };
    }, [history, domain, minStrikeNum, maxStrikeNum]);

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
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
