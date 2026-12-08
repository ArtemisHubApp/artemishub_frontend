import type { ImpactoGuardado, PortaPerfil } from '../aplicacao/perfil/PortaPerfil';
import { ConsentimentoDesatualizado, ErroApi } from '../aplicacao/erros';
import type { Perfil } from '../dominio/perfil';
import { criarApi } from './api/cliente';
import type { components } from './api/tipos.gen';

type Esquemas = components['schemas'];

function doBackend(saida: Esquemas['PerfilSaida']): Perfil {
  const { situacao, formacao, areas, cargo, experiencia, uf, alvo, onboarding } = saida;
  return { situacao, formacao, areas, cargo, experiencia, uf, alvo, onboarding };
}

function paraOBackend(perfil: Perfil): Esquemas['PedidoPerfil'] {
  const { situacao, formacao, areas, cargo, experiencia, uf, alvo, onboarding } = perfil;
  const cargoLimpo = cargo?.trim() ? cargo.trim() : null;
  return { situacao, formacao, areas, cargo: cargoLimpo, experiencia, uf: uf as Esquemas['PedidoPerfil']['uf'], alvo, onboarding };
}

function impactoDoBackend(saida: Esquemas['DadosDeImpactoSaida']): ImpactoGuardado {
  return {
    compartilhado: saida.compartilhado,
    dados: { faixaIdade: saida.faixa_idade, corRaca: saida.cor_raca, genero: saida.genero },
    consentiuEm: saida.consentiu_em,
    consentimento: { versao: saida.consentimento.versao, texto: saida.consentimento.texto },
  };
}

/** PortaPerfil sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarPerfilHttp(api = criarApi()): PortaPerfil {
  return {
    async obter() {
      return doBackend(await api.perfil());
    },
    async salvar(perfil) {
      return doBackend(await api.salvarPerfil(paraOBackend(perfil)));
    },
    async apagar() {
      await api.apagarPerfil();
    },
    async obterImpacto() {
      return impactoDoBackend(await api.dadosDeImpacto());
    },
    async compartilharImpacto(dados, versao) {
      try {
        const saida = await api.salvarDadosDeImpacto({
          faixa_idade: dados.faixaIdade,
          cor_raca: dados.corRaca,
          genero: dados.genero,
          consentimento_versao: versao,
        });
        return impactoDoBackend(saida);
      } catch (erro) {
        if (erro instanceof ErroApi && erro.status === 409 && erro.codigo === 'consentimento_desatualizado') {
          throw new ConsentimentoDesatualizado();
        }
        throw erro;
      }
    },
    async apagarImpacto() {
      await api.apagarDadosDeImpacto();
    },
  };
}
