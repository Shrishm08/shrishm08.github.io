// Scale authored lengths uniformly while preserving viewport-sized containers and breakpoints.
const factor = 0.8;
const lengths = /(url\([^)]*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(?<![\w.-])(-?(?:\d*\.)?\d+)(px|vw|vh|svw|svh|lvw|lvh|dvw|dvh)\b/gi;

export default {
  plugins: [{
    postcssPlugin: 'portfolio-interface-scale',
    Once(root) {
      root.walkDecls(decl => {
      if (decl.source?.input.file?.includes('node_modules')) return;
      decl.value = decl.value.replace(lengths, (match, quoted, number, unit) => {
        if (quoted || (unit.toLowerCase() !== 'px' && Number(number) === 100)) return match;
        return String(Math.round(Number(number) * factor * 10000) / 10000) + unit;
      });
      });
    },
  }],
};

