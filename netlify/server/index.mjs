// Netlify Server entry: keep REST, WebSocket chat and live signaling on one origin.
process.env.WORKERIN_NETLIFY_SERVER = 'true';
process.env.WORKERIN_REQUIRE_SUPABASE = 'true';

// The API module owns the HTTP server and listens on Netlify's PORT.
await import('../../services/api-node/src/entry-server.js');
