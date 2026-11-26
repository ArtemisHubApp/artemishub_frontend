import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const MENSAGEM_DE_CAMADA = 'Dependências só apontam para dentro (veja AGENTS.md).';
const MENSAGEM_DE_FETCH = 'Só src/adaptadores fala com a rede; use uma porta da aplicação.';
const MENSAGEM_DE_COR = 'Use um token de cor de src/ui/estilo.css.';

/** Cor literal: hexadecimal ou função de cor do CSS. */
const COR = String.raw`(#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch)\()`;
const PROPRIEDADE_DE_COR = '/color|Color|background|Background|fill|stroke|border|Border|shadow|Shadow|outline|Outline/';
const ATRIBUTO_DE_COR = '/^(fill|stroke|color|stopColor|floodColor|lightingColor)$/';

/** Cor só conta em contexto de cor, para "#123" num texto não reprovar. */
const SELETORES_DE_COR = [
  `Literal[value=/\\[[^\\]]*${COR}/]`,
  `TemplateElement[value.raw=/\\[[^\\]]*${COR}/]`,
  `Property[key.name=${PROPRIEDADE_DE_COR}] > Literal[value=/${COR}/]`,
  `Property[key.name=${PROPRIEDADE_DE_COR}] TemplateElement[value.raw=/${COR}/]`,
  `JSXAttribute[name.name=${ATRIBUTO_DE_COR}] Literal[value=/${COR}/]`,
].map((selector) => ({ selector, message: MENSAGEM_DE_COR }));

const SELETORES_DE_JSX = ['JSXElement', 'JSXFragment'].map((selector) => ({
  selector,
  message: 'O domínio é puro: sem JSX.',
}));

/**
 * Regras de uma camada: imports (estáticos e dinâmicos) das camadas e pacotes proibidos e, se
 * `semFetch`, nada de fetch (nem por window, globalThis ou self).
 */
function regrasDaCamada({ camadas = [], pacotes = [], semFetch = false, sintaxe = [] }) {
  const alvos = [...camadas.map((camada) => `(^|/)${camada}(/|$)`), ...pacotes.map((pacote) => `^${pacote}(/|$)`)];
  const importDinamico = `ImportExpression[source.value=/${alvos.join('|').replaceAll('/', '\\/')}/]`;
  const regras = {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: [...camadas.flatMap((c) => [`**/${c}`, `**/${c}/**`]), ...pacotes.flatMap((p) => [p, `${p}/**`])],
            message: MENSAGEM_DE_CAMADA,
          },
        ],
      },
    ],
    'no-restricted-syntax': ['error', { selector: importDinamico, message: MENSAGEM_DE_CAMADA }, ...sintaxe],
  };
  if (semFetch) {
    regras['no-restricted-globals'] = ['error', { name: 'fetch', message: MENSAGEM_DE_FETCH }];
    regras['no-restricted-properties'] = [
      'error',
      ...['window', 'globalThis', 'self'].map((object) => ({ object, property: 'fetch', message: MENSAGEM_DE_FETCH })),
    ];
  }
  return regras;
}

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'testes/lint/exemplos', 'src/adaptadores/api/tipos.gen.ts']),
  {
    files: ['**/*.{ts,tsx,js}'],
    extends: [js.configs.recommended, tseslint.configs.strict, reactHooks.configs.flat.recommended],
  },
  {
    files: ['src/dominio/**'],
    rules: regrasDaCamada({
      camadas: ['aplicacao', 'adaptadores', 'ui'],
      pacotes: ['react', 'react-dom', 'react-router'],
      semFetch: true,
      sintaxe: SELETORES_DE_JSX,
    }),
  },
  {
    files: ['src/aplicacao/**'],
    rules: regrasDaCamada({ camadas: ['adaptadores', 'ui'], pacotes: ['react-dom', 'react-router'], semFetch: true }),
  },
  { files: ['src/adaptadores/**'], rules: regrasDaCamada({ camadas: ['ui'] }) },
  {
    files: ['src/ui/**'],
    rules: regrasDaCamada({ camadas: ['adaptadores'], semFetch: true, sintaxe: SELETORES_DE_COR }),
  },
]);
