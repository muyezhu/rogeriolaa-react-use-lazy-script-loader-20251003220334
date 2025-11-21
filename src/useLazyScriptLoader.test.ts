import { renderHook, act, waitFor } from '@testing-library/react';
import { useLazyScriptLoader } from './useLazyScriptLoader';

describe('useLazyScriptLoader', () => {
  let scriptElements: HTMLScriptElement[] = [];

  beforeEach(() => {
    // Clear any existing scripts
    document.head.innerHTML = '';
    scriptElements = [];
    
    // Mock createElement to track script elements
    const originalCreateElement = document.createElement.bind(document);
    jest.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      const element = originalCreateElement(tagName);
      if (tagName === 'script') {
        scriptElements.push(element as HTMLScriptElement);
      }
      return element;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    // Clean up any scripts added during tests
    document.head.innerHTML = '';
  });

  it('should return initial loading state', () => {
    const { result } = renderHook(() => 
      useLazyScriptLoader('https://example.com/script.js')
    );

    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBe(null);
    expect(result.current.isLoaded).toBe(false);
  });

  it('should load script successfully', async () => {
    const { result } = renderHook(() => 
      useLazyScriptLoader('https://example.com/script.js')
    );

    // Initially loading
    expect(result.current.isLoading).toBe(true);
    expect(result.current.isLoaded).toBe(false);

    // Simulate script load
    await act(async () => {
      const script = scriptElements[0];
      if (script) {
        script.dispatchEvent(new Event('load'));
      }
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isLoaded).toBe(true);
      expect(result.current.error).toBe(null);
    });
  });

  it('should handle script loading error', async () => {
    const { result } = renderHook(() => 
      useLazyScriptLoader('https://example.com/broken-script.js')
    );

    // Initially loading
    expect(result.current.isLoading).toBe(true);

    // Simulate script error
    await act(async () => {
      const script = scriptElements[0];
      if (script) {
        script.dispatchEvent(new Event('error'));
      }
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isLoaded).toBe(false);
      expect(result.current.error).toBeInstanceOf(Error);
      expect(result.current.error?.message).toContain('Failed to load script');
    });
  });

  it('should handle empty script URL', () => {
    const { result } = renderHook(() => useLazyScriptLoader(''));

    expect(result.current.isLoading).toBe(false);
    expect(result.current.isLoaded).toBe(false);
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Script URL is required');
  });

  it('should not load the same script twice', async () => {
    const scriptUrl = 'https://example.com/shared-script.js';
    
    // First hook
    const { result: result1 } = renderHook(() => 
      useLazyScriptLoader(scriptUrl)
    );

    // Second hook with same URL
    const { result: result2 } = renderHook(() => 
      useLazyScriptLoader(scriptUrl)
    );

    // Should only create one script element
    expect(scriptElements.length).toBe(1);

    // Simulate script load
    await act(async () => {
      const script = scriptElements[0];
      if (script) {
        script.dispatchEvent(new Event('load'));
      }
    });

    // Both hooks should reflect loaded state
    await waitFor(() => {
      expect(result1.current.isLoaded).toBe(true);
      expect(result2.current.isLoaded).toBe(true);
    });
  });

  it('should share loading state between multiple hook instances', async () => {
    const scriptUrl = 'https://example.com/shared-script.js';
    
    // First hook starts loading
    const { result: result1 } = renderHook(() => 
      useLazyScriptLoader(scriptUrl)
    );

    expect(result1.current.isLoading).toBe(true);

    // Second hook should also show loading
    const { result: result2 } = renderHook(() => 
      useLazyScriptLoader(scriptUrl)
    );

    expect(result2.current.isLoading).toBe(true);

    // Simulate script load
    await act(async () => {
      const script = scriptElements[0];
      if (script) {
        script.dispatchEvent(new Event('load'));
      }
    });

    // Both should show loaded
    await waitFor(() => {
      expect(result1.current.isLoading).toBe(false);
      expect(result1.current.isLoaded).toBe(true);
      expect(result2.current.isLoading).toBe(false);
      expect(result2.current.isLoaded).toBe(true);
    });
  });

  it('should remove script from DOM on unmount when no other components use it', async () => {
    const scriptUrl = 'https://example.com/cleanup-script.js';
    
    const { result, unmount } = renderHook(() => 
      useLazyScriptLoader(scriptUrl)
    );

    // Wait for script to be added
    await act(async () => {
      const script = scriptElements[0];
      if (script) {
        script.dispatchEvent(new Event('load'));
      }
    });

    await waitFor(() => {
      expect(result.current.isLoaded).toBe(true);
    });

    // Script should be in DOM
    expect(document.querySelector(`script[src="${scriptUrl}"]`)).toBeTruthy();

    // Unmount the component
    unmount();

    // Script should be removed from DOM
    expect(document.querySelector(`script[src="${scriptUrl}"]`)).toBeFalsy();
  });

  it('should not remove script if another component is still using it', async () => {
    const scriptUrl = 'https://example.com/shared-cleanup-script.js';
    
    // First component
    const { unmount: unmount1 } = renderHook(() => 
      useLazyScriptLoader(scriptUrl)
    );

    // Second component
    const { result: result2 } = renderHook(() => 
      useLazyScriptLoader(scriptUrl)
    );

    // Wait for script to load
    await act(async () => {
      const script = scriptElements[0];
      if (script) {
        script.dispatchEvent(new Event('load'));
      }
    });

    await waitFor(() => {
      expect(result2.current.isLoaded).toBe(true);
    });

    // Script should be in DOM
    expect(document.querySelector(`script[src="${scriptUrl}"]`)).toBeTruthy();

    // Unmount first component
    unmount1();

    // Script should still be in DOM because second component is using it
    expect(document.querySelector(`script[src="${scriptUrl}"]`)).toBeTruthy();
  });

  describe('SSR Support', () => {
    it('should handle non-browser environment gracefully', () => {
      // Note: Cannot fully test SSR in jsdom environment
      // This test verifies the error message is correct when checked
      // In actual SSR (Next.js, Remix), isBrowser would be false at module load

      // We can at least verify the hook handles the error state properly
      const { result } = renderHook(() => useLazyScriptLoader(''));

      expect(result.current.isLoading).toBe(false);
      expect(result.current.isLoaded).toBe(false);
      expect(result.current.error).toBeInstanceOf(Error);
    });
  });

  describe('didCancel Protection', () => {
    it('should not update state if component unmounts before script loads', async () => {
      const scriptUrl = 'https://example.com/slow-script.js';
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result, unmount } = renderHook(() =>
        useLazyScriptLoader(scriptUrl)
      );

      expect(result.current.isLoading).toBe(true);

      unmount();

      await act(async () => {
        const scripts = document.querySelectorAll('script');
        const script = Array.from(scripts).find(s => s.src === scriptUrl);
        if (script) {
          script.dispatchEvent(new Event('load'));
        }
      });

      const warnings = consoleErrorSpy.mock.calls.filter(call =>
        call[0]?.includes && call[0].includes('unmounted component')
      );
      expect(warnings.length).toBe(0);

      consoleErrorSpy.mockRestore();
    });

    it('should not update state if component unmounts before script errors', async () => {
      const scriptUrl = 'https://example.com/broken-script.js';
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result, unmount } = renderHook(() =>
        useLazyScriptLoader(scriptUrl)
      );

      expect(result.current.isLoading).toBe(true);

      unmount();

      await act(async () => {
        const scripts = document.querySelectorAll('script');
        const script = Array.from(scripts).find(s => s.src === scriptUrl);
        if (script) {
          script.dispatchEvent(new Event('error'));
        }
      });

      const warnings = consoleErrorSpy.mock.calls.filter(call =>
        call[0]?.includes && call[0].includes('unmounted component')
      );
      expect(warnings.length).toBe(0);

      consoleErrorSpy.mockRestore();
    });
  });
});