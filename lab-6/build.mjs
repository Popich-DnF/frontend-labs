import { cp, copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('./', import.meta.url));
const dist = new URL('./dist/', import.meta.url);
const licenses = new URL('licenses/', dist);

await mkdir(licenses, { recursive: true });
await cp(new URL('./public/', import.meta.url), dist, { recursive: true });
await Promise.all([
  copyFile(new URL('./node_modules/react/LICENSE', import.meta.url), new URL('React.txt', licenses)),
  copyFile(new URL('./node_modules/react-dom/LICENSE', import.meta.url), new URL('ReactDOM.txt', licenses)),
  copyFile(new URL('./node_modules/scheduler/LICENSE', import.meta.url), new URL('Scheduler.txt', licenses)),
  copyFile(new URL('./node_modules/react-router/LICENSE.md', import.meta.url), new URL('ReactRouter.txt', licenses)),
  copyFile(new URL('./node_modules/@remix-run/route-pattern/LICENSE', import.meta.url), new URL('RoutePattern.txt', licenses)),
  copyFile(new URL('./node_modules/cookie-es/LICENSE', import.meta.url), new URL('CookieES.txt', licenses)),
]);

await build({
  absWorkingDir: root,
  entryPoints: ['src/main.jsx'],
  outfile: 'dist/app.js',
  format: 'iife',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  loader: { '.module.css': 'local-css' },
  charset: 'utf8',
  legalComments: 'linked',
  define: { 'process.env.NODE_ENV': '"production"' },
});
