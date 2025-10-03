import { useEffect, useState } from "react";

export interface UseLazyScriptLoaderResult {
  isLoading: boolean;
  isLoaded: boolean;
  error: Error | null;
}

type ScriptStatus = "loading" | "loaded" | "error";

interface ScriptEntry {
  status: ScriptStatus;
  error: Error | null;
  promise: Promise<void>;
  element: HTMLScriptElement | null;
  subscribers: number;
}

const scriptRegistry = new Map<string, ScriptEntry>();
const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

function createScriptEntry(url: string): ScriptEntry {
  if (!isBrowser) {
    throw new Error("useLazyScriptLoader can only be used in a browser environment.");
  }

  const script = document.createElement("script");
  script.src = url;
  script.async = true;
  script.dataset.lazyScriptLoader = "true";

  let resolvePromise: () => void = () => undefined;
  let rejectPromise: (error: Error) => void = () => undefined;

  const promise = new Promise<void>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  const entry: ScriptEntry = {
    status: "loading",
    error: null,
    promise,
    element: script,
    subscribers: 1,
  };

  function cleanupListeners() {
    script.removeEventListener("load", handleLoad);
    script.removeEventListener("error", handleError);
  }

  function handleLoad() {
    entry.status = "loaded";
    entry.error = null;
    cleanupListeners();
    resolvePromise();
  }

  function handleError() {
    const error = new Error(`Failed to load script: ${url}`);
    entry.status = "error";
    entry.error = error;
    cleanupListeners();
    if (script.parentNode) {
      script.parentNode.removeChild(script);
    }
    entry.element = null;
    rejectPromise(error);
  }

  script.addEventListener("load", handleLoad);
  script.addEventListener("error", handleError);

  document.head.appendChild(script);

  return entry;
}

export function useLazyScriptLoader(scriptUrl: string): UseLazyScriptLoaderResult {
  const [state, setState] = useState<UseLazyScriptLoaderResult>(() => ({
    isLoading: Boolean(isBrowser && scriptUrl),
    isLoaded: false,
    error: null,
  }));

  useEffect(() => {
    if (!scriptUrl) {
      setState({
        isLoading: false,
        isLoaded: false,
        error: new Error("A script URL must be provided."),
      });
      return;
    }

    if (!isBrowser) {
      setState({
        isLoading: false,
        isLoaded: false,
        error: new Error("useLazyScriptLoader can only be used in a browser environment."),
      });
      return;
    }

    let didCancel = false;

    const existingEntry = scriptRegistry.get(scriptUrl);
    let entry: ScriptEntry;

    if (existingEntry) {
      existingEntry.subscribers += 1;
      entry = existingEntry;
    } else {
      entry = createScriptEntry(scriptUrl);
      scriptRegistry.set(scriptUrl, entry);
    }

    setState({
      isLoading: entry.status === "loading",
      isLoaded: entry.status === "loaded",
      error: entry.error,
    });

    entry.promise
      .then(() => {
        if (didCancel) {
          return;
        }
        setState({
          isLoading: false,
          isLoaded: true,
          error: null,
        });
      })
      .catch((loadError) => {
        if (didCancel) {
          return;
        }
        setState({
          isLoading: false,
          isLoaded: false,
          error: loadError instanceof Error ? loadError : new Error(String(loadError)),
        });
      });

    return () => {
      didCancel = true;
      const currentEntry = scriptRegistry.get(scriptUrl);
      if (!currentEntry) {
        return;
      }

      currentEntry.subscribers -= 1;

      if (currentEntry.subscribers <= 0) {
        if (currentEntry.element && currentEntry.element.parentNode) {
          currentEntry.element.parentNode.removeChild(currentEntry.element);
        }
        scriptRegistry.delete(scriptUrl);
      }
    };
  }, [scriptUrl]);

  return state;
}
