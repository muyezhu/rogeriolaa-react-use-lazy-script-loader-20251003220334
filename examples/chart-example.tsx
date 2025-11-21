import React, { useEffect, useRef } from 'react';
import { useLazyScriptLoader } from '@n0n3br/react-use-lazy-script-loader';

declare global {
  interface Window {
    Chart: any;
  }
}

/**
 * Example using Chart.js library
 * Demonstrates how to use the hook with a charting library
 */
export function ChartExample() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  
  const { isLoading, error, isLoaded } = useLazyScriptLoader(
    'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js'
  );

  useEffect(() => {
    if (isLoaded && canvasRef.current && window.Chart) {
      // Destroy existing chart if it exists
      if (chartRef.current) {
        chartRef.current.destroy();
      }

      // Create new chart
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        chartRef.current = new window.Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Red', 'Blue', 'Yellow', 'Green', 'Purple', 'Orange'],
            datasets: [{
              label: '# of Votes',
              data: [12, 19, 3, 5, 2, 3],
              backgroundColor: [
                'rgba(255, 99, 132, 0.2)',
                'rgba(54, 162, 235, 0.2)',
                'rgba(255, 206, 86, 0.2)',
                'rgba(75, 192, 192, 0.2)',
                'rgba(153, 102, 255, 0.2)',
                'rgba(255, 159, 64, 0.2)'
              ],
              borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
                'rgba(255, 159, 64, 1)'
              ],
              borderWidth: 1
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true
              }
            }
          }
        });
      }
    }

    // Cleanup function
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [isLoaded]);

  if (isLoading) {
    return (
      <div style={{ padding: '20px' }}>
        <h2>Loading Chart.js...</h2>
        <div style={{ 
          width: '100%', 
          height: '400px', 
          background: '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <span>Loading chart library...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        <h2>Error Loading Chart.js</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>Chart.js Example</h2>
      <div style={{ width: '100%', height: '400px' }}>
        <canvas ref={canvasRef}></canvas>
      </div>
    </div>
  );
}