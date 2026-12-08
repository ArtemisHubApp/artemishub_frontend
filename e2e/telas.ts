import type { Page } from '@playwright/test';
import { ID_DA_CONVERSA, type Persona } from './api';

/** Um jeito diferente de ver a mesma tela (no celular, o formulário de Entrar vem depois de "Já tenho conta"). */
export interface EstadoDaTela {
  nome: string;
  /** Projetos do Playwright em que o estado existe. */
  projetos: readonly string[];
  preparar: (page: Page) => Promise<void>;
}

export interface Tela {
  nome: string;
  caminho: string;
  persona: Persona;
  /** Nome acessível do `h1` que mostra a tela carregada. */
  titulo: string | RegExp;
  estados?: EstadoDaTela[];
}

/** Uma tela, ou um estado dela, como os specs a percorrem. */
export interface TelaAuditada extends Omit<Tela, 'estados'> {
  projetos?: readonly string[];
  preparar?: (page: Page) => Promise<void>;
}

/** Toda tela do app. Tela nova no `App.tsx` precisa de uma linha aqui (`testes/telas-e2e.test.ts` confere). */
export const TELAS: Tela[] = [
  {
    nome: 'Entrar',
    caminho: '/entrar',
    persona: 'visitante',
    titulo: 'Mire mais alto na sua carreira',
    estados: [
      {
        nome: 'formulário no celular',
        projetos: ['celular', 'safari-celular'],
        preparar: async (page) => {
          await page.getByRole('button', { name: 'Já tenho conta' }).click();
          await page.getByLabel('E-mail').waitFor();
        },
      },
    ],
  },
  { nome: 'Criar conta', caminho: '/criar-conta', persona: 'visitante', titulo: 'Criar conta' },
  { nome: 'Privacidade', caminho: '/privacidade', persona: 'visitante', titulo: 'Aviso de Privacidade' },
  { nome: 'Início', caminho: '/alvos', persona: 'usuaria', titulo: 'Receber um salário justo' },
  { nome: 'Oráculo', caminho: '/oraculo', persona: 'usuaria', titulo: 'Oráculo de Carreira' },
  {
    nome: 'Oráculo com conversa',
    caminho: `/oraculo/${ID_DA_CONVERSA}`,
    persona: 'usuaria',
    titulo: 'Oráculo de Carreira',
  },
  { nome: 'Minha conta', caminho: '/conta', persona: 'usuaria', titulo: 'Minha conta' },
  { nome: 'Salários & Mercado', caminho: '/mercado', persona: 'usuaria', titulo: 'Seu valor, com dados' },
  { nome: 'Rede Artemis', caminho: '/rede', persona: 'usuaria', titulo: 'Juntas, a gente vai mais longe' },
  { nome: 'Academia (em breve)', caminho: '/academia', persona: 'usuaria', titulo: 'Academia Artemis' },
  { nome: 'Boas-vindas', caminho: '/boas-vindas', persona: 'recem-chegada', titulo: /^Oi, / },
];

/** Todas as TELAS, na ordem, e depois cada estado delas ("Tela (estado)"). */
export function telasAuditadas(): TelaAuditada[] {
  const estados = TELAS.flatMap(({ estados: lista = [], ...tela }) =>
    lista.map((estado) => ({
      ...tela,
      nome: `${tela.nome} (${estado.nome})`,
      projetos: estado.projetos,
      preparar: estado.preparar,
    })),
  );
  return [...TELAS.map(({ nome, caminho, persona, titulo }) => ({ nome, caminho, persona, titulo })), ...estados];
}

/** Rotas do `App.tsx` que não são auditadas, cada uma com o motivo. */
export const EXCECOES: { caminho: string; motivo: string }[] = [
  { caminho: '/catalogo/*', motivo: 'Catálogo do design system: só existe em desenvolvimento e fica fora do build.' },
];
