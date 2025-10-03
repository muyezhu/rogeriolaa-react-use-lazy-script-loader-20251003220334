# React Use Lazy Script Loader

A simple and efficient React hook, `@n0n3br/reac-use-lazy-script-loader`, for asynchronously loading external JavaScript files.

## Overview

This hook simplifies the process of loading external scripts in a React application. It handles loading states, errors, and prevents the same script from being loaded multiple times across different components. It also cleans up by removing the script tag from the DOM when it's no longer needed.

## Features

-   **Lazy Loading**: Scripts are loaded on-demand when the component mounts.
-   **State Management**: Provides `isLoading`, `isLoaded`, and `error` states.
-   **Error Handling**: Catches network and script evaluation errors.
-   **Duplicate Prevention**: Ensures a script is only fetched and loaded once, even if requested by multiple components.
-   **Automatic Cleanup**: Removes the script tag from the DOM when no components are using it anymore.

## Installation

You can install the hook using npm or yarn:

```bash
npm install @n0n3br/reac-use-lazy-script-loader
```

or

```bash
yarn add @n0n3br/reac-use-lazy-script-loader
```

## Usage

Here is a basic example of how to use the `useLazyScriptLoader` hook in a component:

```jsx
import React from 'react';
import useLazyScriptLoader from '@n0n3br/reac-use-lazy-script-loader';

function MyComponent() {
  const { isLoading, isLoaded, error } = useLazyScriptLoader('https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY');

  if (isLoading) {
    return <div>Loading script...</div>;
  }

  if (error) {
    return <div>Error loading script: {error.message}</div>;
  }

  if (isLoaded) {
    // You can now use the functionality from the loaded script.
    // For example, if it's the Google Maps API:
    // const map = new window.google.maps.Map(document.getElementById('map'), { ... });
    return <div>Script loaded successfully!</div>;
  }

  return null;
}

export default MyComponent;
```

## Return Values

The hook returns an object with the following properties:

-   `isLoading` (`boolean`): `true` while the script is being fetched and evaluated, otherwise `false`.
-   `isLoaded` (`boolean`): `true` once the script has been successfully loaded, otherwise `false`.
-   `error` (`Error | null`): An `Error` object if the script fails to load, otherwise `null`.

## License

This project is licensed under the MIT License.