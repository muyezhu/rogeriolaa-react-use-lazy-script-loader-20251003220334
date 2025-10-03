import { useState, useEffect } from 'react';

// Module-level cache to store script status
// Possible statuses: 'loading', 'loaded', 'error'
const scriptCache = new Map();

function useLazyScriptLoader(scriptUrl) {
  const [state, setState] = useState(() => {
    if (!scriptUrl) {
      return { isLoading: false, error: new Error("Script URL cannot be empty."), isLoaded: false };
    }
    const cacheEntry = scriptCache.get(scriptUrl);
    if (cacheEntry) {
      return {
        isLoading: cacheEntry.status === 'loading',
        error: cacheEntry.status === 'error' ? cacheEntry.error : null,
        isLoaded: cacheEntry.status === 'loaded',
      };
    }
    return { isLoading: true, error: null, isLoaded: false };
  });

  useEffect(() => {
    if (!scriptUrl) {
      return;
    }

    let cacheEntry = scriptCache.get(scriptUrl);

    // This function will be called to update the component's state.
    // It's the "subscriber" function.
    const updateState = (entry) => {
      setState({
        isLoading: entry.status === 'loading',
        error: entry.status === 'error' ? entry.error : null,
        isLoaded: entry.status === 'loaded',
      });
    };

    if (cacheEntry) {
      // Script is already in cache (loading, loaded, or error).
      // Subscribe this component to future updates.
      cacheEntry.subscribers.add(updateState);
    } else {
      // Script not in cache, let's load it.
      const script = document.createElement('script');
      script.src = scriptUrl;
      script.async = true;

      // Create a new cache entry.
      const newCacheEntry = {
        script,
        status: 'loading',
        subscribers: new Set([updateState]),
        error: null,
      };
      scriptCache.set(scriptUrl, newCacheEntry);

      const onScriptLoad = () => {
        newCacheEntry.status = 'loaded';
        // Notify all subscribers.
        newCacheEntry.subscribers.forEach(sub => sub(newCacheEntry));
      };

      const onScriptError = () => {
        newCacheEntry.status = 'error';
        newCacheEntry.error = new Error(`Failed to load script: ${scriptUrl}`);
        // The script tag is now useless, remove it.
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
        newCacheEntry.script = null; // Don't hold a reference to the failed script tag
        // Notify all subscribers.
        newCacheEntry.subscribers.forEach(sub => sub(newCacheEntry));
      };

      script.addEventListener('load', onScriptLoad);
      script.addEventListener('error', onScriptError);

      document.head.appendChild(script);
    }

    // Cleanup function.
    return () => {
      // This check is necessary in case the scriptUrl is cleared.
      if (!scriptUrl) return;
      
      const entry = scriptCache.get(scriptUrl);
      if (entry) {
        // Unsubscribe this component.
        entry.subscribers.delete(updateState);

        // If no other component is using this script, clean up.
        if (entry.subscribers.size === 0) {
          if (entry.script && entry.script.parentNode) {
            // Remove the script tag from the DOM.
            entry.script.parentNode.removeChild(entry.script);
          }
          // Remove the entry from the cache.
          scriptCache.delete(scriptUrl);
        }
      }
    };
  }, [scriptUrl]);

  return state;
}

export default useLazyScriptLoader;