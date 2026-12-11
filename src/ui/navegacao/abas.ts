import { CAMINHO_DA_REDE } from '../../dominio/rede';
import type { NomeDoIcone } from '../componentes/Icone';

export interface Aba {
  caminho: string;
  nome: string;
  nomeCurto: string;
  icone: NomeDoIcone;
  emBreve: boolean;
}

export const CAMINHO_DO_INICIO = '/alvos';
export const CAMINHO_DO_ORACULO = '/oraculo';
export const CAMINHO_DA_ACADEMIA = '/academia';
export const CAMINHO_DO_MERCADO = '/mercado';
/** Vagas é uma aba dentro de Salários & Mercado, não um item do menu. */
export const CAMINHO_DAS_VAGAS = `${CAMINHO_DO_MERCADO}/vagas`;
export { CAMINHO_DA_REDE };

export const ABAS: readonly Aba[] = [
  { caminho: CAMINHO_DO_INICIO, nome: 'Meus Alvos', nomeCurto: 'Início', icone: 'alvos', emBreve: false },
  { caminho: CAMINHO_DO_ORACULO, nome: 'Oráculo de Carreira', nomeCurto: 'Oráculo', icone: 'oraculo', emBreve: false },
  { caminho: CAMINHO_DA_REDE, nome: 'Rede Artemis', nomeCurto: 'Rede', icone: 'rede', emBreve: false },
  { caminho: CAMINHO_DA_ACADEMIA, nome: 'Academia Artemis', nomeCurto: 'Academia', icone: 'academia', emBreve: false },
  { caminho: CAMINHO_DO_MERCADO, nome: 'Salários & Mercado', nomeCurto: 'Mercado', icone: 'mercado', emBreve: false },
];
