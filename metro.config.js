const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// react-native-svg e react-native-screens têm o campo "react-native" no
// package.json apontando para TypeScript source (src/). O Metro tenta compilar
// esses arquivos e falha em imports internos sem index (ex: './fabric').
// Redirecionamos para a saída CommonJS já compilada.
const USAR_COMPILADO = new Set(['react-native-svg', 'react-native-screens']);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (USAR_COMPILADO.has(moduleName)) {
    const pkgDir = path.dirname(
      require.resolve(`${moduleName}/package.json`)
    );
    const compilado = path.join(pkgDir, 'lib', 'commonjs', 'index.js');
    return { type: 'sourceFile', filePath: compilado };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
