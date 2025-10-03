import React from 'react';
import { useLazyScriptLoader } from '@n0n3br/react-use-lazy-script-loader';

/**
 * Basic example demonstrating the useLazyScriptLoader hook
 * This example loads a CDN-hosted library and displays loading states
 */
export function BasicExample() {
  const { isLoading, error, isLoaded } = useLazyScriptLoader(
    'https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js'
  );

  // Display loading state
  if (isLoading) {
    return (
      <div style={{ padding: '20px' }}>
        <h2>Loading Lodash...</h2>
        <div style={{ marginTop: '10px' }}>
          <span>⏳ Please wait while the script loads...</span>
        </div>
      </div>
    );
  }

  // Display error state
  if (error) {
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        <h2>Error Loading Script</h2>
        <p>{error.message}</p>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  // Display success state
  if (isLoaded) {
    // TypeScript will complain about window._ if not properly typed
    // In a real app, you'd add proper type definitions
    const lodashVersion = (window as any)._.VERSION;
    
    return (
      <div style={{ padding: '20px' }}>
        <h2>✅ Lodash Loaded Successfully!</h2>
        <p>Version: {lodashVersion}</p>
        <p>
          You can now use Lodash functions like:
        </p>
        <pre style={{ background: '#f4f4f4', padding: '10px' }}>
          {`_.map([1, 2, 3], n => n * 2) = ${JSON.stringify((window as any)._.map([1, 2, 3], (n: number) => n * 2))}`}
        </pre>
      </div>
    );
  }

  return null;
}