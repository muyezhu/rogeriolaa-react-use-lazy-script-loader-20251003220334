# @n0n3br/react-use-lazy-script-loader

A React hook that simplifies the process of loading external JavaScript files asynchronously.

## Features

- 🚀 **Lazy Loading**: Load external scripts only when needed
- 🔄 **Automatic Deduplication**: Prevents loading the same script multiple times
- 📊 **Loading States**: Track loading, loaded, and error states
- 🧹 **Automatic Cleanup**: Removes scripts when no longer needed
- 💪 **TypeScript Support**: Fully typed for better developer experience
- ⚛️ **React Best Practices**: Built with hooks and proper lifecycle management

## Installation

```bash
npm install @n0n3br/react-use-lazy-script-loader
```

or

```bash
yarn add @n0n3br/react-use-lazy-script-loader
```

## Usage

### Basic Example

```tsx
import React from 'react';
import { useLazyScriptLoader } from '@n0n3br/react-use-lazy-script-loader';

function MyComponent() {
  const { isLoading, error, isLoaded } = useLazyScriptLoader(
    'https://cdn.example.com/external-library.js'
  );

  if (isLoading) {
    return <div>Loading script...</div>;
  }

  if (error) {
    return <div>Error loading script: {error.message}</div>;
  }

  if (isLoaded) {
    return <div>Script loaded successfully! You can now use the external library.</div>;
  }

  return null;
}
```

### Advanced Example with Google Maps

```tsx
import React, { useEffect } from 'react';
import { useLazyScriptLoader } from '@n0n3br/react-use-lazy-script-loader';

function GoogleMap() {
  const { isLoading, error, isLoaded } = useLazyScriptLoader(
    `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY`
  );

  useEffect(() => {
    if (isLoaded && window.google) {
      // Initialize Google Maps
      const map = new window.google.maps.Map(document.getElementById('map'), {
        center: { lat: -34.397, lng: 150.644 },
        zoom: 8,
      });
    }
  }, [isLoaded]);

  if (isLoading) {
    return <div>Loading Google Maps...</div>;
  }

  if (error) {
    return <div>Failed to load Google Maps: {error.message}</div>;
  }

  return <div id="map" style={{ width: '100%', height: '400px' }} />;
}
```

### Multiple Scripts Example

```tsx
import React from 'react';
import { useLazyScriptLoader } from '@n0n3br/react-use-lazy-script-loader';

function MultipleScripts() {
  const jqueryScript = useLazyScriptLoader('https://code.jquery.com/jquery-3.6.0.min.js');
  const bootstrapScript = useLazyScriptLoader(
    'https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js'
  );

  const allLoaded = jqueryScript.isLoaded && bootstrapScript.isLoaded;
  const hasError = jqueryScript.error || bootstrapScript.error;
  const isLoading = jqueryScript.isLoading || bootstrapScript.isLoading;

  if (isLoading) {
    return <div>Loading dependencies...</div>;
  }

  if (hasError) {
    return <div>Error loading scripts</div>;
  }

  if (allLoaded) {
    return <div>All scripts loaded! jQuery and Bootstrap are ready.</div>;
  }

  return null;
}
```

## API

### `useLazyScriptLoader(scriptUrl: string)`

#### Parameters

- `scriptUrl` (string): The URL of the JavaScript file to load.

#### Returns

An object with the following properties:

| Property | Type | Description |
|----------|------|-------------|
| `isLoading` | `boolean` | `true` while the script is being fetched and evaluated, `false` when it's loaded or an error occurs |
| `error` | `Error \| null` | An `Error` object if an error occurred during loading, `null` otherwise |
| `isLoaded` | `boolean` | `true` when the script has successfully loaded and been evaluated, `false` otherwise |

## Features in Detail

### Automatic Deduplication

The hook automatically prevents loading the same script multiple times. If multiple components request the same script URL, only one network request is made, and all components share the same loading state.

```tsx
// Component A
function ComponentA() {
  const { isLoaded } = useLazyScriptLoader('https://example.com/script.js');
  // ...
}

// Component B
function ComponentB() {
  const { isLoaded } = useLazyScriptLoader('https://example.com/script.js');
  // Same script URL - no duplicate loading!
}
```

### Automatic Cleanup

When a component unmounts, the hook automatically removes the script tag from the DOM if no other components are using it. This prevents memory leaks and keeps the DOM clean.

### Error Handling

The hook provides comprehensive error handling:

```tsx
function MyComponent() {
  const { error, isLoaded } = useLazyScriptLoader('https://invalid-url.com/script.js');

  if (error) {
    // Handle different error scenarios
    console.error('Script loading failed:', error.message);
    
    // You can implement retry logic
    return (
      <div>
        <p>Failed to load script</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  // ...
}
```

## TypeScript

The hook is fully typed and exports its types for use in your TypeScript projects:

```tsx
import { useLazyScriptLoader, UseLazyScriptLoaderResult } from '@n0n3br/react-use-lazy-script-loader';

const MyComponent: React.FC = () => {
  const scriptState: UseLazyScriptLoaderResult = useLazyScriptLoader('https://example.com/script.js');
  
  // TypeScript knows the shape of scriptState
  if (scriptState.isLoaded) {
    // ...
  }
  
  return null;
};
```

## Best Practices

1. **Check for Global Variables**: After a script loads, check if the expected global variables or functions are available:

```tsx
useEffect(() => {
  if (isLoaded && window.YourLibrary) {
    // Safe to use YourLibrary
    window.YourLibrary.init();
  }
}, [isLoaded]);
```

2. **Handle Loading States**: Always provide feedback to users while scripts are loading:

```tsx
if (isLoading) {
  return <Spinner />;
}
```

3. **Error Recovery**: Implement proper error handling and recovery mechanisms:

```tsx
if (error) {
  return <ErrorBoundary error={error} retry={() => window.location.reload()} />;
}
```

4. **Conditional Loading**: You can conditionally load scripts based on user actions or other conditions:

```tsx
function ConditionalLoader() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const { isLoaded } = useLazyScriptLoader(
    shouldLoad ? 'https://example.com/script.js' : ''
  );

  return (
    <div>
      <button onClick={() => setShouldLoad(true)}>Load Script</button>
      {isLoaded && <div>Script loaded!</div>}
    </div>
  );
}
```

## Browser Support

This hook supports all modern browsers that support ES2015+ and React Hooks (React 16.8+).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT © [@n0n3br](https://github.com/n0n3br)