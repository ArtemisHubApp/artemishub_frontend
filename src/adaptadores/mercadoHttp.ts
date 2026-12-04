import type { PortaMercado } from '../aplicacao/mercado/PortaMercado';
import type { FaixaDeMercado, Recorte } from '../dominio/mercado';
import { criarApi } from './api/cliente';
import type { components } from './api/tipos.gen';

type Esquemas = components['schemas'];

function recorte(saida: Esquemas['Recorte'] | null | undefined): Recorte | null {
  return saida ? { vinculos: saida.n, p25: saida.p25, p50: saida.p50, p75: saida.p75 } : null;
}

function faixaDoBackend(saida: Esquemas['FaixaSaida']): FaixaDeMercado {
  return {
    familia: saida.cbo_familia,
    nomeDaFamilia: saida.cbo_familia_nome,
    ufPedida: saida.uf_pedida,
    ufUsada: saida.uf_usada,
    fonte: saida.fonte,
    todos: recorte(saida.por_sexo.todos),
    mulheres: recorte(saida.por_sexo.feminino),
    homens: recorte(saida.por_sexo.masculino),
  };
}

/** PortaMercado sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarMercadoHttp(api = criarApi()): PortaMercado {
  return {
    async buscarOcupacoes(termo, signal) {
      const { ocupacoes } = await api.ocupacoes(termo, signal);
      return ocupacoes.map((o) => ({ cbo: o.cbo, nome: o.cbo_nome, familia: o.cbo_familia, nomeDaFamilia: o.cbo_familia_nome }));
    },
    async obterFaixa(familia, uf, signal) {
      return faixaDoBackend(await api.faixa(familia, uf, signal));
    },
  };
}
