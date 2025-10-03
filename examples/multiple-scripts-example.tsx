import React, { useEffect, useState } from 'react';
import { useLazyScriptLoader } from '@n0n3br/react-use-lazy-script-loader';

/**
 * Example demonstrating loading multiple scripts
 * Shows how to coordinate multiple script dependencies
 */
export function MultipleScriptsExample() {
  const [message, setMessage] = useState<string>('');
  
  // Load jQuery
  const jquery = useLazyScriptLoader(
    'https://code.jquery.com/jquery-3.7.1.min.js'
  );
  
  // Load Moment.js
  const moment = useLazyScriptLoader(
    'https://cdn.jsdelivr.net/npm/moment@2.29.4/moment.min.js'
  );
  
  // Load Lodash
  const lodash = useLazyScriptLoader(
    'https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js'
  );

  // Calculate combined states
  const isLoading = jquery.isLoading || moment.isLoading || lodash.isLoading;
  const hasError = jquery.error || moment.error || lodash.error;
  const allLoaded = jquery.isLoaded && moment.isLoaded && lodash.isLoaded;

  useEffect(() => {
    if (allLoaded) {
      // All scripts are loaded, we can use them
      const $ = (window as any).$;
      const moment = (window as any).moment;
      const _ = (window as any)._;
      
      if ($ && moment && _) {
        const now = moment().format('MMMM Do YYYY, h:mm:ss a');
        const numbers = _.range(1, 6);
        const squared = _.map(numbers, (n: number) => n * n);
        
        setMessage(`
          ✅ All libraries loaded successfully!
          📅 Current time (via Moment.js): ${now}
          🔢 Numbers squared (via Lodash): ${squared.join(', ')}
          💰 jQuery version: ${$.fn.jquery}
        `);
      }
    }
  }, [allLoaded]);

  // Render loading states for each script
  const renderScriptStatus = (name: string, state: typeof jquery) => (
    <div style={{ marginBottom: '10px' }}>
      <strong>{name}:</strong>
      {state.isLoading && ' ⏳ Loading...'}
      {state.error && ` ❌ Error: ${state.error.message}`}
      {state.isLoaded && ' ✅ Loaded'}
    </div>
  );

  return (
    <div style={{ padding: '20px' }}>
      <h2>Multiple Scripts Example</h2>
      
      <div style={{ 
        background: '#f5f5f5', 
        padding: '15px', 
        borderRadius: '5px',
        marginBottom: '20px'
      }}>
        <h3>Script Loading Status:</h3>
        {renderScriptStatus('jQuery', jquery)}
        {renderScriptStatus('Moment.js', moment)}
        {renderScriptStatus('Lodash', lodash)}
      </div>

      {isLoading && (
        <div style={{ 
          padding: '20px', 
          background: '#e3f2fd',
          borderRadius: '5px'
        }}>
          <strong>Loading scripts...</strong>
          <div style={{ marginTop: '10px' }}>
            Please wait while all dependencies are loaded.
          </div>
        </div>
      )}

      {hasError && (
        <div style={{ 
          padding: '20px', 
          background: '#ffebee',
          borderRadius: '5px',
          color: '#c62828'
        }}>
          <strong>Error loading scripts!</strong>
          <div style={{ marginTop: '10px' }}>
            One or more scripts failed to load. Please check your network connection.
          </div>
        </div>
      )}

      {allLoaded && (
        <div style={{ 
          padding: '20px', 
          background: '#e8f5e9',
          borderRadius: '5px'
        }}>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{message}</pre>
        </div>
      )}
    </div>
  );
}