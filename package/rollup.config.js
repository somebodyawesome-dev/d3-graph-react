import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import terser from '@rollup/plugin-terser';
import peerDepsExternal from 'rollup-plugin-peer-deps-external';
import postCSS from 'rollup-plugin-postcss';
import typescript from 'rollup-plugin-typescript2';

import pkg from './package.json';
export default [
  {
    input: 'src/index.ts',
    output: [
      {
        file: pkg.main,
        format: 'cjs',
      },
      {
        file: pkg.module,
        format: 'es',
      },
    ],
    // 'smallest' drops side-effect-only imports, and the injected CSS is one
    treeshake: { preset: 'smallest', moduleSideEffects: (id) => id.endsWith('.css') },
    plugins: [
      peerDepsExternal(),
      typescript({
        tsconfig: './tsconfig.json',
        // the plugin's default `*.ts+(|x)` glob no longer matches .tsx since picomatch 2.3.2
        include: ['**/*.{ts,tsx}'],
        // keep test declarations out of the published package
        tsconfigOverride: { exclude: ['src/tests'] },
      }),
      // injected from JS: a .css import in the output breaks plain Node (SSR, vitest)
      postCSS({
        minimize: true,
        // modules: false,
        extensions: ['.css'],
        inject: true,
        plugins: [require('tailwindcss'), require('autoprefixer')],
      }),
      babel({
        babelHelpers: 'bundled',
        exclude: 'node_modules/**',
        presets: [
          '@babel/preset-env',
          '@babel/preset-react',
          '@babel/preset-typescript', // Include TypeScript preset
        ],
      }),
      nodeResolve(),
      commonjs(),

      terser(),
      replace({
        preventAssignment: false,
        'process.env.NODE_ENV': '"production"',
      }),
    ],
    external: [...Object.keys(pkg.peerDependencies || {})],
  },
];
