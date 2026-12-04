import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Perfil } from '../dominio/perfil';
import { montar } from './montar';
import { naApi, PERFIL_NOVO, SALVAR_PERFIL, VER_PERFIL } from './perfil';
import { conta, servidorFalso } from './servidorFalso';

/** O backend de verdade: guarda o que recebe e nunca faz o onboarding voltar atrás. */
export function backendDoPerfil(inicial: Perfil = PERFIL_NOVO, extras: Parameters<typeof servidorFalso>[0] = {}) {
  let guardado: Perfil = inicial;
  const ordem = [null, 'dispensado', 'concluido'];
  const servidor = servidorFalso({
    'GET /v1/conta': conta(),
    [VER_PERFIL]: () => ({ status: 200, corpo: naApi(guardado) }),
    [SALVAR_PERFIL]: () => {
      const corpo = servidor.pedidos.at(-1)?.corpo as Perfil;
      const onboarding =
        ordem.indexOf(corpo.onboarding) > ordem.indexOf(guardado.onboarding) ? corpo.onboarding : guardado.onboarding;
      guardado = { ...corpo, onboarding };
      return { status: 200, corpo: naApi(guardado) };
    },
    'DELETE /v1/perfil': () => {
      guardado = { ...PERFIL_NOVO, onboarding: 'concluido' };
      return { status: 204 };
    },
    ...extras,
  });
  return { servidor, guardado: () => guardado };
}

export const pergunta = (texto: string | RegExp) => screen.findByRole('heading', { level: 1, name: texto });
export const botao = (nome: string | RegExp) => screen.getByRole('button', { name: nome });
export const clicar = (nome: string | RegExp) => userEvent.click(botao(nome));

export async function abrir(caminho = '/boas-vindas', inicial?: Perfil, extras?: Parameters<typeof servidorFalso>[0]) {
  const backend = backendDoPerfil(inicial, extras);
  const tela = montar(caminho);
  return { ...backend, tela };
}
