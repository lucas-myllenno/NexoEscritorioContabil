const ts = require('typescript');

module.exports = {
  process(conteudo, arquivo) {
    const resultado = ts.transpileModule(conteudo, {
      fileName: arquivo,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    });
    return { code: resultado.outputText };
  },
};
