const {
  shareAll,
  withModuleFederationPlugin,
} = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'campanhas-mfe',

  exposes: {
    './Rotas': './projects/campanhas-mfe/src/aplicacao/aplicacao.rotas.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },
});
