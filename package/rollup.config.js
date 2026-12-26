import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import terser from '@rollup/plugin-terser';
import peerDepsExternal from 'rollup-plugin-peer-deps-external';
import postCSS from 'rollup-plugin-postcss';
import typescript from 'rollup-plugin-typescript2';

import pkg from './package.json';
function injectImport() {
  return {
    name: 'inject-import',
    renderChunk(code, _chunk, { format }) {
      // Node resolves to the cjs file and cannot load css (SSR, vitest); bundlers still see the require
      const importStatement =
        format === 'cjs' ? `try{require('./index.css')}catch(e){}\n` : `import './index.css';\n`;
      return importStatement + code;
    },
  };
}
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
    treeshake: 'smallest',
    plugins: [
      peerDepsExternal(),
      typescript({
        tsconfig: './tsconfig.json',
        // the plugin's default `*.ts+(|x)` glob no longer matches .tsx since picomatch 2.3.2
        include: ['**/*.{ts,tsx}'],
        // keep test declarations out of the published package
        tsconfigOverride: { exclude: ['src/tests'] },
      }),
      postCSS({
        extract: true,
        minimize: true,
        // modules: false,
        extensions: ['.css'],
        inject: true,
        plugins: [require('tailwindcss'), require('autoprefixer')],
      }),
      injectImport(),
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
