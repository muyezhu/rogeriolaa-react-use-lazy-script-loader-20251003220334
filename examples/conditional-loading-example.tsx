import React, { useState, useEffect } from 'react';
import { useLazyScriptLoader } from '@n0n3br/react-use-lazy-script-loader';

/**
 * Example demonstrating conditional script loading
 * Shows how to load scripts based on user interaction or conditions
 */
export function ConditionalLoadingExample() {
  const [shouldLoadScript, setShouldLoadScript] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [mapType, setMapType] = useState<'none' | 'google' | 'mapbox'>('none');

  // Conditionally load analytics script
  const analytics = useLazyScriptLoader(
    analyticsEnabled ? 'https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID' : ''
  );

  // Conditionally load map scripts based on selection
  const googleMaps = useLazyScriptLoader(
    mapType === 'google' ? 'https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY' : ''
  );
  
  const mapbox = useLazyScriptLoader(
    mapType === 'mapbox' ? 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js' : ''
  );

  // Load a heavy library on demand
  const heavyLibrary = useLazyScriptLoader(
    shouldLoadScript ? 'https://cdn.jsdelivr.net/npm/three@0.157.0/build/three.min.js' : ''
  );

  useEffect(() => {
    if (analytics.isLoaded) {
      console.log('Analytics script loaded - would initialize tracking here');
    }
  }, [analytics.isLoaded]);

  useEffect(() => {
    if (googleMaps.isLoaded) {
      console.log('Google Maps loaded - would initialize map here');
    }
  }, [googleMaps.isLoaded]);

  useEffect(() => {
    if (mapbox.isLoaded) {
      console.log('Mapbox loaded - would initialize map here');
    }
  }, [mapbox.isLoaded]);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Conditional Loading Example</h2>
      
      {/* On-demand loading section */}
      <div style={{ 
        marginBottom: '30px',
        padding: '15px',
        border: '1px solid #ddd',
        borderRadius: '5px'
      }}>
        <h3>1. On-Demand Loading</h3>
        <p>Load a heavy library only when needed:</p>
        
        {!shouldLoadScript ? (
          <button 
            onClick={() => setShouldLoadScript(true)}
            style={{
              padding: '10px 20px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Load Three.js (3D Library)
          </button>
        ) : (
          <div>
            {heavyLibrary.isLoading && <p>⏳ Loading Three.js...</p>}
            {heavyLibrary.error && <p style={{ color: 'red' }}>❌ Error: {heavyLibrary.error.message}</p>}
            {heavyLibrary.isLoaded && (
              <div style={{ color: 'green' }}>
                ✅ Three.js loaded! Version: {(window as any).THREE?.REVISION || 'unknown'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Feature toggle section */}
      <div style={{ 
        marginBottom: '30px',
        padding: '15px',
        border: '1px solid #ddd',
        borderRadius: '5px'
      }}>
        <h3>2. Feature Toggle</h3>
        <p>Enable/disable features that require external scripts:</p>
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input
            type="checkbox"
            checked={analyticsEnabled}
            onChange={(e) => setAnalyticsEnabled(e.target.checked)}
          />
          Enable Analytics
        </label>
        
        {analyticsEnabled && (
          <div style={{ marginTop: '10px', paddingLeft: '20px' }}>
            {analytics.isLoading && <span>⏳ Loading analytics...</span>}
            {analytics.error && <span style={{ color: 'red' }}>❌ Failed to load analytics</span>}
            {analytics.isLoaded && <span style={{ color: 'green' }}>✅ Analytics active</span>}
          </div>
        )}
      </div>

      {/* Conditional choice section */}
      <div style={{ 
        padding: '15px',
        border: '1px solid #ddd',
        borderRadius: '5px'
      }}>
        <h3>3. Conditional Choice</h3>
        <p>Load different scripts based on user selection:</p>
        
        <div style={{ marginBottom: '10px' }}>
          <label>
            <input
              type="radio"
              name="mapType"
              value="none"
              checked={mapType === 'none'}
              onChange={() => setMapType('none')}
            />
            No Map
          </label>
          <label style={{ marginLeft: '15px' }}>
            <input
              type="radio"
              name="mapType"
              value="google"
              checked={mapType === 'google'}
              onChange={() => setMapType('google')}
            />
            Google Maps
          </label>
          <label style={{ marginLeft: '15px' }}>
            <input
              type="radio"
              name="mapType"
              value="mapbox"
              checked={mapType === 'mapbox'}
              onChange={() => setMapType('mapbox')}
            />
            Mapbox
          </label>
        </div>

        {mapType !== 'none' && (
          <div style={{ 
            marginTop: '10px',
            padding: '10px',
            background: '#f5f5f5',
            borderRadius: '3px'
          }}>
            {mapType === 'google' && (
              <>
                {googleMaps.isLoading && <span>⏳ Loading Google Maps...</span>}
                {googleMaps.error && <span style={{ color: 'red' }}>❌ Failed to load Google Maps</span>}
                {googleMaps.isLoaded && <span style={{ color: 'green' }}>✅ Google Maps ready</span>}
              </>
            )}
            {mapType === 'mapbox' && (
              <>
                {mapbox.isLoading && <span>⏳ Loading Mapbox...</span>}
                {mapbox.error && <span style={{ color: 'red' }}>❌ Failed to load Mapbox</span>}
                {mapbox.isLoaded && <span style={{ color: 'green' }}>✅ Mapbox ready</span>}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}