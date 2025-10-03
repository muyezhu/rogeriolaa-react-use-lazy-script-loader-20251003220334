# @n0n3br/reac-use-lazy-script-loader

A lightweight React hook that simplifies loading external JavaScript files on demand while safely sharing the request across multiple components.

## Installation

```bash
npm install @n0n3br/reac-use-lazy-script-loader
# or
yarn add @n0n3br/reac-use-lazy-script-loader
```

## Usage

```tsx
import { useLazyScriptLoader } from "@n0n3br/reac-use-lazy-script-loader";

function Map() {
  const { isLoading, isLoaded, error } = useLazyScriptLoader(
    "https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY"
  );

  if (isLoading) {
    return <p>Loading map library…</p>;
  }

  if (error) {
    return <p>Failed to load the map library: {error.message}</p>;
  }

  if (!isLoaded) {
    return null;
  }

  return <div id="map" />;
}
```

## API

### `useLazyScriptLoader(scriptUrl: string)`

Returns an object describing the loading state for the requested script URL:

- `isLoading` – `true` while the script is being fetched and evaluated.
- `isLoaded` – `true` once the script has been successfully loaded.
- `error` – Contains the loading `Error` (or `null` when no error occurred).

## How it works

- Scripts are appended to `document.head` and removed when the last subscribing component unmounts for better isolation.
- Concurrent components requesting the same script share a single `<script>` element and promise, preventing duplicate downloads.
- Load and error events are tracked to update subscribers with accurate status information.

## License

MIT
