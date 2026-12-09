import { ESTADOS, MODELOS, NIVEIS } from '../../dominio/oportunidades';

/** As opções dos filtros no formato do `FiltroSuspenso`. */
export const OPCOES_DE_ESTADO = ESTADOS.map(({ codigo, rotulo }) => ({ valor: codigo, rotulo }));
export const OPCOES_DE_MODELO = MODELOS.map(({ codigo, rotulo }) => ({ valor: codigo, rotulo }));
export const OPCOES_DE_NIVEL = NIVEIS.map(({ codigo, rotulo }) => ({ valor: codigo, rotulo }));
