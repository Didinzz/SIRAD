import React from 'react';
import ReactECharts from 'echarts-for-react';
import { FaChartBar } from 'react-icons/fa';
import { useState } from 'react';

const AkdChart = ({ data }) => {
    const chartData = [...data].reverse();
    // const [totalAkdActive, setTotalAkdActive] = useState(chartData.length);
    const totalAkdActive = chartData.length;

    console.log('AKD Chart Data:', chartData);


    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e5e7eb',
            borderWidth: 1,
            textStyle: { color: '#1f2937' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'value',
            splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } }
        },
        yAxis: {
            type: 'category',
            data: chartData.map(item => item.nama_akd || 'Tanpa Nama'),
            axisTick: { show: false },
            axisLine: { show: false },
            axisLabel: { 
                fontSize: 12,
                width: 130,
                overflow: 'truncate',
             }
        },
        series: [{
            name: 'Jumlah Rapat',
            type: 'bar',
            data: chartData.map(item => item.jumlah_rapat || 0),
            itemStyle: {
                color: '#F6C000',
                borderRadius: [0, 8, 8, 0]
            },
            label: {
                show: true,
                position: 'right',
                color: '#1f2937',
                fontWeight: 'bold'
            },
            barWidth: '40%'
        }]
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-5 border-b border-yellow-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                        <FaChartBar className="text-white" />
                    </div>
                    Aktivitas Rapat per AKD
                </h2>
                <p className="text-sm text-gray-600 mt-1">{totalAkdActive} AKD paling aktif berdasarkan periode</p>
            </div>
            <div className="p-6">
                <ReactECharts option={option} style={{ height: '350px' }} />
            </div>
        </div>
    );
};

export default AkdChart;