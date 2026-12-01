// Netlify hosts the static frontend; the API runs on the WorkerIN Render service.
window.WORKERIN_CONFIG = Object.freeze({
  apiBaseUrl: location.hostname.endsWith('netlify.app') ? 'https://workerin.onrender.com' : '',
});
