import type { PortaPlano } from '../aplicacao/plano/PortaPlano';
import type { EtapaGuardada } from '../dominio/plano';
import { criarApi } from './api/cliente';
import type { components } from './api/tipos.gen';

function doBackend({ alvo, etapa, estado }: components['schemas']['EtapaSaida']): EtapaGuardada {
  return { alvo, etapa, estado };
}

/** PortaPlano sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarPlanoHttp(api = criarApi()): PortaPlano {
  return {
    async obter() {
      return (await api.plano()).etapas.map(doBackend);
    },
    async mudar(alvo, etapa, estado) {
      return doBackend(await api.mudarEtapa(alvo, etapa, { estado }));
    },
  };
}
