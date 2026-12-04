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
export const CAMINHO_DO_MERCADO = '/mercado';

export const ABAS: readonly Aba[] = [
  { caminho: CAMINHO_DO_INICIO, nome: 'Meus Alvos', nomeCurto: 'Início', icone: 'alvos', emBreve: false },
  { caminho: CAMINHO_DO_ORACULO, nome: 'Oráculo de Carreira', nomeCurto: 'Oráculo', icone: 'oraculo', emBreve: false },
  { caminho: '/rede', nome: 'Rede Artemis', nomeCurto: 'Rede', icone: 'rede', emBreve: true },
  { caminho: '/academia', nome: 'Academia Artemis', nomeCurto: 'Academia', icone: 'academia', emBreve: true },
  { caminho: CAMINHO_DO_MERCADO, nome: 'Salários & Mercado', nomeCurto: 'Mercado', icone: 'mercado', emBreve: false },
];
