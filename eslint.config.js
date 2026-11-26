import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const COR_HEXADECIMAL = '/#[0-9a-fA-F]{3,8}\\b/';
const MENSAGEM_DE_COR = 'Use um token de cor de src/ui/estilo.css, não cor hexadecimal.';

function limitarImportacoes({ camadas = [], pacotes = [] }) {
  const mensagem = 'Dependências só apontam para dentro (veja AGENTS.md).';
  return {
    'no-restricted-imports': [
      'error',
      {
        paths: pacotes.map((nome) => ({ name: nome, message: mensagem })),
        patterns: camadas.map((camada) => ({ group: [`**/${camada}`, `**/${camada}/**`], message: mensagem })),
      },
    ],
  };
}

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'testes/lint/exemplos', 'src/adaptadores/api/tipos.gen.ts']),
  {
    files: ['**/*.{ts,tsx,js}'],
    extends: [js.configs.recommended, tseslint.configs.strict, reactHooks.configs.flat.recommended],
  },
  {
    files: ['src/dominio/**'],
    rules: limitarImportacoes({
      camadas: ['aplicacao', 'adaptadores', 'ui'],
      pacotes: ['react', 'react-dom', 'react-router'],
    }),
  },
  { files: ['src/aplicacao/**'], rules: limitarImportacoes({ camadas: ['adaptadores', 'ui'], pacotes: ['react-dom', 'react-router'] }) },
  { files: ['src/adaptadores/**'], rules: limitarImportacoes({ camadas: ['ui'] }) },
  { files: ['src/ui/**'], rules: limitarImportacoes({ camadas: ['adaptadores'] }) },
  {
    files: ['src/ui/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=${COR_HEXADECIMAL}]`, message: MENSAGEM_DE_COR },
        { selector: `TemplateElement[value.raw=${COR_HEXADECIMAL}]`, message: MENSAGEM_DE_COR },
      ],
    },
  },
]);
