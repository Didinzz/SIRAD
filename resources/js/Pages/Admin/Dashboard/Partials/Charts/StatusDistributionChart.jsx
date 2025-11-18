import React from 'react';
import ReactECharts from 'echarts-for-react';
import { FaChartPie } from 'react-icons/fa';

const StatusDistributionChart = ({ data }) => {
    const option = {
        tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} ({d}%)'
        },
        legend: {
            top: '5%',
            left: 'center'
        },
        series: [{
            name: 'Status Rapat',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
                borderRadius: 10,
                borderColor: '#fff',
                borderWidth: 2
            },
            label: {
                show: true,
                formatter: '{b}: {d}%'
            },
            data: data,
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-green-50 to-teal-50 p-5 border-b border-green-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                        <FaChartPie className="text-white" />
                    </div>
                    Distribusi Status Rapat
                </h2>
            </div>
            <div className="p-6">
                <ReactECharts option={option} style={{ height: '300px' }} />
            </div>
        </div>
    );
};

export default StatusDistributionChart;