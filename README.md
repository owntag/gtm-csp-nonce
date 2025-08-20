# Google Tag Manager with CSP Nonce Demo

This is a minimal demo application demonstrating how to properly implement Google Tag Manager (GTM) with Content Security Policy (CSP) using nonces.

## Overview

This demo shows:
- Server-side nonce generation for each request
- Proper CSP header configuration for GTM
- Nonce-aware GTM container implementation
- Event tracking examples with CSP enabled

## Requirements

- Node.js v24 or higher
- npm

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm dev
```

The application will run on `http://localhost:3000`

## How It Works

1. **Nonce Generation**: The Express server generates a unique cryptographic nonce for each request using `crypto.randomBytes(16).toString('base64')`

2. **CSP Headers**: The server sets CSP headers that include full Google Analytics 4 support with Google Signals:
   - `script-src 'nonce-{generated-nonce}' https://*.googletagmanager.com`
   - `img-src https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com`
   - `connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com https://pagead2.googlesyndication.com`
   - `frame-src https://td.doubleclick.net https://www.googletagmanager.com`

3. **GTM Implementation**: The GTM container code includes the nonce attribute and propagates it to any scripts GTM injects

## Features

- **Unique Nonce Per Request**: Each page load gets a fresh nonce for security
- **GTM Event Testing**: Interactive buttons to test dataLayer events
- **CSP Compliance**: Fully compliant with CSP best practices
- **Visual Feedback**: Shows the current nonce and event status
- **Google Analytics 4 Support**: CSP configured for GA4 with Google Signals

## GTM Container

This demo uses GTM container ID: `GTM-TSZG6FVK`

To use your own container:
1. Replace `GTM-TSZG6FVK` in `server.js` with your container ID
2. Ensure your GTM container doesn't use features requiring `unsafe-eval` (avoid Custom JavaScript variables)

## Google Analytics 4 Compatibility

This demo includes full CSP support for Google Analytics 4 with Google Signals:
- Supports all GA4 tracking features
- Enables Google Signals for cross-device tracking
- Includes all necessary domains for DoubleClick integration
- Compatible with Google Ads remarketing features

Note: The CSP does not include all Google TLDs. If you need support for specific regional Google domains, add them to the CSP configuration (e.g., `https://*.google.de`, `https://*.google.co.uk`).

## Security Notes

- Nonces are generated server-side and are unique per request
- The nonce-aware GTM snippet automatically propagates nonces to injected scripts
- No `unsafe-inline` or `unsafe-eval` directives are needed for basic GTM functionality

## Testing CSP

To verify CSP is working:
1. Open browser DevTools
2. Check the Network tab for CSP headers
3. Look for any CSP violations in the Console
4. Test the event tracking buttons - they should work without CSP errors

## References

- [Google's CSP Guide for Tag Manager](https://developers.google.com/tag-platform/security/guides/csp)
- [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
