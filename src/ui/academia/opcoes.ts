import { FORMATOS, PRECOS } from '../../dominio/oportunidades';

const opcoes = (lista: readonly { codigo: string; rotulo: string }[]) =>
  lista.map(({ codigo, rotulo }) => ({ valor: codigo, rotulo }));

/** As duas seções do filtro da Academia, no computador e na folha do celular. */
export const SECOES_DOS_FILTROS = [
  { rotulo: 'Preço', opcoes: opcoes(PRECOS) },
  { rotulo: 'Formato', opcoes: opcoes(FORMATOS) },
];
