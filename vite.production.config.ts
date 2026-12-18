import { defineConfig } from 'vite';
import config from './vite.config';

export default defineConfig({
  ...config,
  base: '/',
  define: { 'process.env': 'globalThis.REMS_REQUEST_GEN_CONFIG' },
  plugins: [
    ...(config.plugins ?? []),
    {
      name: 'request-generator-runtime-settings',
      generateBundle() {
        const settings = Object.fromEntries(
          Object.entries(process.env).filter(([key]) => key.startsWith('VITE_'))
        );
        this.emitFile({ type: 'asset', fileName: 'public-settings.json', source: JSON.stringify(settings) });
      },
      transformIndexHtml: {
        order: 'post',
        handler: () => [
          { tag: 'script', attrs: { src: '/runtime-config.js' }, injectTo: 'head-prepend' }
        ]
      }
    }
  ]
});
