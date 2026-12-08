import type { DadosDeImpacto, Perfil } from '../../dominio/perfil';

export interface ImpactoGuardado {
  compartilhado: boolean;
  dados: DadosDeImpacto;
  consentiuEm: string | null;
  /** O texto da autorização vem do backend, com a versão que o envio deve citar. */
  consentimento: { versao: string; texto: string };
}

export interface PortaPerfil {
  /** Sem perfil, vem vazio e com `onboarding: null`. */
  obter(): Promise<Perfil>;
  /** Manda o perfil inteiro; o backend nunca faz o `onboarding` voltar atrás. */
  salvar(perfil: Perfil): Promise<Perfil>;
  /** Apaga as respostas e deixa o onboarding concluído. */
  apagar(): Promise<void>;
  obterImpacto(): Promise<ImpactoGuardado>;
  /** Rejeita com `ConsentimentoDesatualizado` se a versão não for a vigente. */
  compartilharImpacto(dados: DadosDeImpacto, versao: string): Promise<ImpactoGuardado>;
  apagarImpacto(): Promise<void>;
}
