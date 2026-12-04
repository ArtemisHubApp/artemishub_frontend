import type { Formato, Modelo, Nivel, Oportunidade, Ordem, TipoDeOportunidade } from '../../dominio/oportunidades';

/** O que a API filtra; o que fica de fora não restringe. */
export interface ConsultaDeOportunidades {
  tipos?: TipoDeOportunidade[];
  busca?: string;
  uf?: string;
  modelos?: Modelo[];
  niveis?: Nivel[];
  afirmativa?: boolean;
  /** true: só gratuitos; false: só pagos; sem: os dois. */
  gratuito?: boolean;
  formatos?: Formato[];
  salvas?: boolean;
  ordem: Ordem;
}

export interface PaginaDeOportunidades {
  oportunidades: Oportunidade[];
  proximo: string | null;
  /** Quantas há com esses filtros, em todas as páginas. */
  total: number;
}

/** Vagas e a Academia. Rotas propostas em artemishub_backend#4. */
export interface PortaOportunidades {
  listar(consulta: ConsultaDeOportunidades, cursor?: string): Promise<PaginaDeOportunidades>;
  salvar(id: string, ligar: boolean): Promise<void>;
}
