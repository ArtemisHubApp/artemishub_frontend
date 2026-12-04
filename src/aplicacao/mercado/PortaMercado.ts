import type { FaixaDeMercado, Ocupacao } from '../../dominio/mercado';

/** Faixa salarial da RAIS. Só leitura; o salário dela não passa por aqui. */
export interface PortaMercado {
  buscarOcupacoes(termo: string, signal?: AbortSignal): Promise<Ocupacao[]>;
  obterFaixa(familia: string, uf: string, signal?: AbortSignal): Promise<FaixaDeMercado>;
}
