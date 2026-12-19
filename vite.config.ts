import { copyFileSync } from 'fs'
import { resolve } from 'path'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: resolve(import.meta.dirname, 'tsconfig.vue.json'),
      entryRoot: resolve(import.meta.dirname, 'src'),
      include: ['src/**/*.ts', 'src/**/*.vue'],
      exclude: ['src/**/*.spec.ts'],
      bundleTypes: true,
      // The same declarations under `.d.cts`: a `require()` host under node16 reads `.d.ts` as ESM.
      // Each entry's declarations are one rolled file without relative imports, so a copy is enough.
      afterBuild: () => {
        for (const name of ['index', 'vue']) {
          copyFileSync(resolve(import.meta.dirname, `dist/${name}.d.ts`), resolve(import.meta.dirname, `dist/${name}.d.cts`))
        }
      },
    }),
  ],
  build: {
    lib: {
      entry: { index: resolve(import.meta.dirname, 'src/index.ts'), vue: resolve(import.meta.dirname, 'src/vue/index.ts') },
      formats: ['es', 'cjs'],
      fileName: (format, entryAlias) => `${entryAlias}.${format === 'es' ? 'mjs' : 'cjs'}`,
      cssFileName: 'style',
    },
    rollupOptions: {
      external: ['vue', /^@dskripchenko\/ui($|\/)/],
      output: {
        manualChunks: (id) => (id.includes('/src/') && !id.includes('/src/vue/') ? 'core' : undefined),
      },
    },
    minify: false,
    sourcemap: true,
  },
  test: { globals: true, environment: 'node', include: ['src/**/*.spec.ts', 'tests/**/*.spec.ts'] },
})
