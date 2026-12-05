import { loadConfig } from './config/env.js';
import { createApp } from './app.js';

const config = loadConfig();
const app = createApp({ config });

app.listen(config.port, () => {
  const modeLabel = config.geminiApiKey ? 'Gemini AI + Smart Rules fallback' : 'Smart Rules';
  console.info(`PauseCheck server listening on http://localhost:${config.port} (${modeLabel})`);
});
