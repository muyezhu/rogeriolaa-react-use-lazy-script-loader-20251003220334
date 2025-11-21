import { useEffect, useState, useCallback } from 'react';

export interface UseLazyScriptLoaderResult {
  isLoading: boolean;
  error: Error | null;
  isLoaded: boolean;
}

interface ScriptState {
  loading: boolean;
  loaded: boolean;
  error: Error | null;
  callbacks: Set<(state: Omit<ScriptState, 'callbacks'>) => void>;
}

// Check if running in browser environment
const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

// Global registry to track script loading states
const scriptRegistry = new Map<string, ScriptState>();

// Helper to check if a script is already in the DOM
const isScriptInDOM = (src: string): boolean => {
  if (!isBrowser) return false;
  return !!document.querySelector(`script[src="${src}"]`);
};

// Helper to create and load a script
const loadScript = (src: string): void => {
  // Check if already loading or loaded
  const existingState = scriptRegistry.get(src);
  if (existingState) {
    return;
  }

  // Initialize state
  const state: ScriptState = {
    loading: true,
    loaded: false,
    error: null,
    callbacks: new Set(),
  };
  scriptRegistry.set(src, state);

  // Check if script already exists in DOM
  if (isScriptInDOM(src)) {
    state.loading = false;
    state.loaded = true;
    notifyCallbacks(src);
    return;
  }

  // Create and append script element
  const script = document.createElement('script');
  script.src = src;
  script.async = true;

  const handleLoad = () => {
    const currentState = scriptRegistry.get(src);
    if (currentState) {
      currentState.loading = false;
      currentState.loaded = true;
      currentState.error = null;
      notifyCallbacks(src);
    }
  };

  const handleError = (_event: ErrorEvent | Event) => {
    const currentState = scriptRegistry.get(src);
    if (currentState) {
      currentState.loading = false;
      currentState.loaded = false;
      currentState.error = new Error(`Failed to load script: ${src}`);
      notifyCallbacks(src);
    }
  };

  script.addEventListener('load', handleLoad);
  script.addEventListener('error', handleError);

  document.head.appendChild(script);
};

// Helper to notify all callbacks for a script
const notifyCallbacks = (src: string): void => {
  const state = scriptRegistry.get(src);
  if (!state) return;

  const { callbacks, ...stateWithoutCallbacks } = state;
  callbacks.forEach(callback => callback(stateWithoutCallbacks));
};

// Helper to subscribe to script state changes
const subscribeToScript = (
  src: string,
  callback: (state: Omit<ScriptState, 'callbacks'>) => void
): (() => void) => {
  const state = scriptRegistry.get(src);
  if (!state) return () => {};

  state.callbacks.add(callback);

  // Return unsubscribe function
  return () => {
    state.callbacks.delete(callback);
  };
};

export const useLazyScriptLoader = (scriptUrl: string): UseLazyScriptLoaderResult => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const updateState = useCallback((state: Omit<ScriptState, 'callbacks'>) => {
    setIsLoading(state.loading);
    setError(state.error);
    setIsLoaded(state.loaded);
  }, []);

  useEffect(() => {
    if (!scriptUrl) {
      setError(new Error('Script URL is required'));
      return;
    }

    if (!isBrowser) {
      setIsLoading(false);
      setIsLoaded(false);
      setError(new Error('useLazyScriptLoader can only be used in a browser environment.'));
      return;
    }

    let didCancel = false;

    // Check current state
    const existingState = scriptRegistry.get(scriptUrl);

    if (existingState) {
      // Script is already being loaded or has been loaded
      setIsLoading(existingState.loading);
      setError(existingState.error);
      setIsLoaded(existingState.loaded);
    } else {
      // Start loading the script
      setIsLoading(true);
      setError(null);
      setIsLoaded(false);
      loadScript(scriptUrl);
    }

    // Subscribe to state changes with didCancel protection
    const unsubscribe = subscribeToScript(scriptUrl, (state) => {
      if (didCancel) return;
      updateState(state);
    });

    // Cleanup function
    return () => {
      didCancel = true;
      unsubscribe();

      // Remove script from DOM when component unmounts
      // Only if no other components are using it
      const state = scriptRegistry.get(scriptUrl);
      if (state && state.callbacks.size === 0) {
        const script = document.querySelector(`script[src="${scriptUrl}"]`);
        if (script) {
          script.remove();
        }
        scriptRegistry.delete(scriptUrl);
      }
    };
  }, [scriptUrl, updateState]);

  return {
    isLoading,
    error,
    isLoaded,
  };
};