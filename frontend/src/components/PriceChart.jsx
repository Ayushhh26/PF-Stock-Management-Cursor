import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';

const PriceChart = ({ data, smaShort, smaLong, symbol }) => {
  const chartContainerRef = useRef();
  const chartRef = useRef();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!data || data.length === 0) {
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
      height: 400,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: 0, // Normal
      },
    });

    chartRef.current = chart;

    // Add candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    // Prepare candlestick data
    const candlestickData = data.map((item) => ({
      time: item.timestamp / 1000,
      open: item.open,
      high: item.high,
      low: item.low,
      close: item.close,
    }));

    candlestickSeries.setData(candlestickData);

    // Add SMA series if available
    if (smaShort && smaShort.length > 0) {
      const shortSmaSeries = chart.addLineSeries({
        color: '#ff9800',
        lineWidth: 2,
        title: 'SMA Short',
      });

      const shortSmaData = data
        .map((item, index) => ({
          time: item.timestamp / 1000,
          value: smaShort[index],
        }))
        .filter((item) => item.value !== null && item.value !== undefined);

      shortSmaSeries.setData(shortSmaData);
    }

    if (smaLong && smaLong.length > 0) {
      const longSmaSeries = chart.addLineSeries({
        color: '#2196f3',
        lineWidth: 2,
        title: 'SMA Long',
      });

      const longSmaData = data
        .map((item, index) => ({
          time: item.timestamp / 1000,
          value: smaLong[index],
        }))
        .filter((item) => item.value !== null && item.value !== undefined);

      longSmaSeries.setData(longSmaData);
    }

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
  }, [data, smaShort, smaLong]);

  if (isLoading && (!data || data.length === 0)) {
    return <div className="chart-loading">Loading chart...</div>;
  }

  return (
    <div className="price-chart">
      <h3>{symbol} - Price Chart</h3>
      <div ref={chartContainerRef} className="chart-container" />
    </div>
  );
};

export default PriceChart;
