import { PERFIL_VAZIO, type Perfil } from '../dominio/perfil';

/** Perfil inventado, com todas as perguntas respondidas. */
export const CHEIO: Perfil = {
  situacao: ['estudo', 'clt'],
  formacao: 'graduacao',
  areas: ['dados_ia'],
  cargo: 'Analista de dados',
  experiencia: 'de_1_a_3',
  uf: 'BA',
  alvo: 'valor',
  onboarding: 'concluido',
};

export const PERFIL_NOVO: Perfil = PERFIL_VAZIO;
