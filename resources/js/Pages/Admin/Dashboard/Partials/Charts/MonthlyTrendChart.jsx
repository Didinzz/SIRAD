import React from 'react';
import ReactECharts from 'echarts-for-react';
import { FaChartLine } from 'react-icons/fa';

const MonthlyTrendChart = ({ data }) => {
    const option = {
        tooltip: {
            trigger: 'axis'
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '10%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: data.map(item => item.month),
            axisLine: { lineStyle: { color: '#e5e7eb' } }
        },
        yAxis: {
            type: 'value',
            splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } }
        },
        series: [{
            name: 'Jumlah Rapat',
            type: 'line',
            smooth: true,
            data: data.map(item => item.count),
            itemStyle: { color: '#3b82f6' },
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
                        { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
                    ]
                }
            },
            lineStyle: { width: 3 }
        }]
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 border-b border-blue-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                        <FaChartLine className="text-white" />
                    </div>
                    Tren Rapat Bulanan
                </h2>
                <p className="text-sm text-gray-600 mt-1">6 bulan terakhir</p>
            </div>
            <div className="p-6">
                <ReactECharts option={option} style={{ height: '300px' }} />
            </div>
        </div>
    );
};

export default MonthlyTrendChart;