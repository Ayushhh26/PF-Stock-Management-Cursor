import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';

const RSIChart = ({ data, rsi, symbol }) => {
  const chartContainerRef = useRef();
  const chartRef = useRef();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!data || data.length === 0 || !rsi || rsi.length === 0) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#1a1a1a' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#2a2a2a' },
        horzLines: { color: '#2a2a2a' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 200,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
      rightPriceScale: {
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },
    });

    chartRef.current = chart;

    // Add RSI series
    const rsiSeries = chart.addLineSeries({
      color: '#9c27b0',
      lineWidth: 2,
      title: 'RSI',
    });

    // Prepare RSI data
    const rsiData = data
      .map((item, index) => ({
        time: item.timestamp / 1000,
        value: rsi[index],
      }))
      .filter((item) => item.value !== null && item.value !== undefined);

    rsiSeries.setData(rsiData);

    // Add overbought/oversold lines
    const overboughtSeries = chart.addLineSeries({
      color: '#ef5350',
      lineWidth: 1,
      lineStyle: 2, // Dashed
      title: 'Overbought (70)',
    });

    const oversoldSeries = chart.addLineSeries({
      color: '#26a69a',
      lineWidth: 1,
      lineStyle: 2, // Dashed
      title: 'Oversold (30)',
    });

    const referenceData = rsiData.map((item) => ({
      time: item.time,
      value: 70,
    }));

    overboughtSeries.setData(referenceData);

    const oversoldData = rsiData.map((item) => ({
      time: item.time,
      value: 30,
    }));

    oversoldSeries.setData(oversoldData);

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    chart.timeScale().fitContent();

    setIsLoading(false);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, rsi]);

  if (isLoading && (!data || data.length === 0 || !rsi)) {
    return <div className="chart-loading">Loading RSI chart...</div>;
  }

  return (
    <div className="rsi-chart">
      <h3>RSI Indicator</h3>
      <div ref={chartContainerRef} className="chart-container" />
    </div>
  );
};

export default RSIChart;
