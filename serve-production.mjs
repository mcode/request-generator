import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';

const assets = fileURLToPath(new URL('./build/', import.meta.url));
const defaults = JSON.parse(readFileSync(new URL('./public-settings.json', import.meta.url), 'utf8'));
const publicOverrides = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => key.startsWith('VITE_'))
);
const settings = { ...defaults, ...publicOverrides };
const runtimeConfig = `globalThis.REMS_REQUEST_GEN_CONFIG = ${JSON.stringify(settings)};\n`;
const app = express();

app.disable('x-powered-by');
app.get('/runtime-config.js', (_request, response) => {
  response.set('Cache-Control', 'no-store').type('application/javascript').send(runtimeConfig);
});
app.get('/.well-known/jwks.json', (_request, response) => {
  response.sendFile('.well-known/jwks.json', { root: assets, dotfiles: 'allow' });
});
app.get(['/', '/index', '/index/backoffice', '/launch', '/patient-portal', '/register'], (_request, response) => {
  response.sendFile('index.html', { root: assets });
});
app.use(express.static(assets, { index: false, redirect: false }));

const server = app.listen(3000, '0.0.0.0', () => console.log('Request Generator listening on port 3000'));
process.once('SIGINT', () => server.close());
process.once('SIGTERM', () => server.close());
