const { withNx } = require('@nx/rollup/with-nx');

module.exports = withNx(
  {
    main: './src/index.ts',
    outputPath: '../../dist/apps/ui',
    tsConfig: './tsconfig.lib.json',
    compiler: 'babel',
    external: ['react', 'react-dom'],
    format: ['cjs', 'esm'],
    assets: [{ input: '.', output: '.', glob: 'README.md' }],
  },
  {
    // provide additional rollup configuration here. By default, rollup will
    // run babel on the code, and use the Nx babel configuration.
    // See: https://rollupjs.org/guide/en/#configuration-files
    // and: https://nx.dev/packages/rollup
  }
);