import type { Usuaria } from '../../dominio/usuaria';

export interface DadosDeCadastro {
  nome: string;
  email: string;
  senha: string;
  consentimento: boolean;
}

export interface PortaSessao {
  /** null quando não há sessão válida. */
  obterUsuaria(): Promise<Usuaria | null>;
  entrar(email: string, senha: string): Promise<void>;
  sair(): Promise<void>;
  cadastrar(dados: DadosDeCadastro): Promise<void>;
  textoDoConsentimento(signal?: AbortSignal): Promise<string>;
  /** Avisa quando uma rota protegida responde que não há sessão; devolve o cancelamento. */
  aoExpirar(ouvinte: () => void): () => void;
}
