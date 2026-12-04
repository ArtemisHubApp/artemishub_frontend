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

/** Como a API devolve: snake_case e `atualizado_em`. */
export const naApi = (perfil: Perfil, atualizadoEm: string | null = '2026-12-03T12:00:00Z') => ({
  ...perfil,
  atualizado_em: atualizadoEm,
});

export const PERFIL_RESOLVIDO: Perfil = { ...PERFIL_VAZIO, onboarding: 'concluido' };
export const PERFIL_RESOLVIDO_NA_API = naApi(PERFIL_RESOLVIDO, null);

export const TEXTO_DA_AUTORIZACAO =
  'Autorizo o uso destas respostas, sem meu nome, nas estatísticas de impacto da Artemis. Elas ficam separadas do meu perfil, não vão para a IA e posso apagá-las quando quiser em Minha conta.';

export const impactoNaApi = (dados: { faixa_idade?: string | null; cor_raca?: string | null; genero?: string | null } = {}) => {
  const compartilhado = Object.values(dados).some((valor) => valor !== null && valor !== undefined);
  return {
    compartilhado,
    faixa_idade: dados.faixa_idade ?? null,
    cor_raca: dados.cor_raca ?? null,
    genero: dados.genero ?? null,
    consentiu_em: compartilhado ? '2026-12-03T12:00:00Z' : null,
    consentimento: { versao: '2026-12-03', texto: TEXTO_DA_AUTORIZACAO },
  };
};
export const IMPACTO_VAZIO_NA_API = impactoNaApi();

export const VER_PERFIL = 'GET /v1/perfil';
export const SALVAR_PERFIL = 'PUT /v1/perfil';
export const APAGAR_PERFIL = 'DELETE /v1/perfil';
export const VER_IMPACTO = 'GET /v1/dados-de-impacto';
export const SALVAR_IMPACTO = 'PUT /v1/dados-de-impacto';
export const APAGAR_IMPACTO = 'DELETE /v1/dados-de-impacto';
