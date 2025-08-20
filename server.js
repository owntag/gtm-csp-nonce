import express from 'express';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to generate nonce for each request
app.use((req, res, next) => {
  // Generate a random nonce for this request
  res.locals.nonce = crypto.randomBytes(16).toString('base64');
  next();
});

// Set CSP headers
app.use((req, res, next) => {
  const nonce = res.locals.nonce;
  
  // Build CSP header with nonce - includes Google Analytics 4 support with Google Signals
  const cspHeader = [
    `script-src 'nonce-${nonce}' https://*.googletagmanager.com`,
    `img-src https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com`,
    `connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com https://pagead2.googlesyndication.com`,
    `frame-src https://td.doubleclick.net https://www.googletagmanager.com`,
    `style-src 'self' 'unsafe-inline'`,
    `font-src 'self' data:`,
    `default-src 'self'`
  ].join('; ');
  
  res.setHeader('Content-Security-Policy', cspHeader);
  next();
});

// Serve static files
app.use(express.static('public'));

// Main route
app.get('/', (req, res) => {
  const nonce = res.locals.nonce;
  
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GTM with CSP Nonce Demo</title>
    <style>
        body {
            font-family: Arial, Helvetica, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
            line-height: 1.6;
        }
        .info-box {
            background-color: #f0f7ff;
            border: 1px solid #0066cc;
            border-radius: 8px;
            padding: 1rem;
            margin: 1rem 0;
        }
        .nonce-display {
            font-family: monospace;
            background-color: #f5f5f5;
            padding: 0.5rem;
            border-radius: 4px;
            word-break: break-all;
        }
        button {
            background-color: #0066cc;
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            border-radius: 4px;
            cursor: pointer;
            font-size: 1rem;
            margin: 0.5rem;
        }
        button:hover {
            background-color: #0052a3;
        }
        .status {
            margin-top: 1rem;
            padding: 1rem;
            border-radius: 4px;
        }
        .status.success {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .status.error {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
    </style>
    
    <!-- Google Tag Manager with nonce -->
    <script nonce="${nonce}">(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;var n=d.querySelector('[nonce]');
    n&&j.setAttribute('nonce',n.nonce||n.getAttribute('nonce'));f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','GTM-TSZG6FVK');</script>
    <!-- End Google Tag Manager -->
</head>
<body>    
    <h1>Google Tag Manager with CSP Nonce Demo</h1>
    
    <div class="info-box">
        <h2>Current Request Nonce</h2>
        <p>This nonce was generated server-side for this specific request:</p>
        <div class="nonce-display">${nonce}</div>
    </div>
    
    <div id="status"></div>
    
    <h2>How It Works</h2>
    <ol>
        <li>The server generates a unique nonce for each request using <code>crypto.randomBytes()</code></li>
        <li>The nonce is included in the CSP <code>script-src</code> directive</li>
        <li>The GTM container script includes the nonce attribute</li>
        <li>GTM propagates the nonce to any scripts it injects</li>
    </ol>
    
    <h2>CSP Configuration</h2>
    <p>The following CSP directives are set for this page (includes Google Analytics 4 with Google Signals support):</p>
    <ul>
        <li><code>script-src 'nonce-{generated-nonce}' https://*.googletagmanager.com</code></li>
        <li><code>img-src https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com</code></li>
        <li><code>connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com https://pagead2.googlesyndication.com</code></li>
        <li><code>frame-src https://td.doubleclick.net https://www.googletagmanager.com</code></li>
    </ul>
    <p><strong>Note:</strong> This configuration supports Google Tag Manager, Google Analytics 4, and Google Signals for enhanced cross-device tracking.</p>
    
    <script nonce="${nonce}">
        // Helper functions for GTM events
        function trackEvent(eventName, eventLabel) {
            if (typeof dataLayer !== 'undefined') {
                dataLayer.push({
                    'event': eventName,
                    'eventLabel': eventLabel,
                    'timestamp': new Date().toISOString()
                });
                showStatus('Event "' + eventName + '" with label "' + eventLabel + '" pushed to dataLayer', 'success');
            } else {
                showStatus('dataLayer not found. GTM may not be loaded yet.', 'error');
            }
        }
        
        function trackPageView() {
            if (typeof dataLayer !== 'undefined') {
                dataLayer.push({
                    'event': 'virtual_page_view',
                    'pagePath': '/virtual-page',
                    'pageTitle': 'Virtual Page View Test'
                });
                showStatus('Virtual page view pushed to dataLayer', 'success');
            } else {
                showStatus('dataLayer not found. GTM may not be loaded yet.', 'error');
            }
        }
        
        function showStatus(message, type) {
            const statusDiv = document.getElementById('status');
            statusDiv.className = 'status ' + type;
            statusDiv.textContent = message;
            
            // Clear status after 3 seconds
            setTimeout(() => {
                statusDiv.className = '';
                statusDiv.textContent = '';
            }, 3000);
        }
        
        // Log when GTM loads
        window.addEventListener('load', function() {
            if (typeof dataLayer !== 'undefined') {
                console.log('GTM loaded successfully with CSP nonce');
                console.log('dataLayer:', dataLayer);
            }
        });
    </script>
</body>
</html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 GTM CSP Nonce Demo Server running on http://localhost:${PORT}`);
  console.log('\n📝 Each request generates a unique nonce for CSP');
  console.log('🔒 Content Security Policy is enforced with script-src nonce\n');
});
