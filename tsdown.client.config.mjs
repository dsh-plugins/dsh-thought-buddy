/**
 * Client-bundle build (tsdown) — the standard DSH client pipeline:
 * plain-ESM source (src/client/index.ts + generated src/client/data.ts)
 * bundled to CJS and wrapped in the __ModuleLoader__.load({ id, factory })
 * shell the web profile requires.
 *
 * Externalizes host-shared React/Cordis modules while inlining self-contained
 * SVG/rAF logic and `@dsh-plugin/dsh-config-api/client`.
 */
import { fileURLToPath } from 'node:url'

const CLIENT_EXTERNALS = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
]

export default {
  entry: { client: fileURLToPath(new URL('./src/client/index.ts', import.meta.url)) },
  outDir: fileURLToPath(new URL('./lib', import.meta.url)),
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  dts: false,
  sourcemap: true,
  clean: false,
  deps: {
    neverBundle: CLIENT_EXTERNALS,
    alwaysBundle: (id) => !CLIENT_EXTERNALS.includes(id),
    onlyBundle: false,
  },
  inputOptions: {
    resolve: {
      conditionNames: ['browser', 'import', 'require', 'default'],
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
  },
  outputOptions: {
    entryFileNames: 'client.js',
    banner: 'window.__ModuleLoader__.load({ id: "@dsh-plugin/dsh-thought-buddy", factory: (require) => {',
    footer: 'return module.exports; } });',
    intro: 'var module = { exports: {} }; var exports = module.exports;',
    codeSplitting: false,
  },
}
