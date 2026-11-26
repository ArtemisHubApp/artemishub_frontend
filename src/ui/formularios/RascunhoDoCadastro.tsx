import { createContext, useContext, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { CAMINHO_DA_PRIVACIDADE, CAMINHO_DE_CRIAR_CONTA } from '../navegacao/caminhos';

const VAZIO = { nome: '', email: '', senha: '', aceito: false };
const TELAS_DO_CADASTRO: readonly string[] = [CAMINHO_DE_CRIAR_CONTA, CAMINHO_DA_PRIVACIDADE];

type Rascunho = typeof VAZIO;

const Contexto = createContext<[Rascunho, (mudanca: Partial<Rascunho>) => void] | null>(null);

/**
 * O que ela digitou no cadastro, só em memória (a senha nunca vai para o navegador guardar), para
 * sobreviver à ida ao Aviso de Privacidade. Qualquer outra tela apaga.
 */
export function RascunhoDoCadastroProvider({ children }: { children: ReactNode }) {
  const [rascunho, setRascunho] = useState(VAZIO);
  const { pathname } = useLocation();
  if (rascunho !== VAZIO && !TELAS_DO_CADASTRO.includes(pathname)) setRascunho(VAZIO);
  const mudar = (mudanca: Partial<Rascunho>) => setRascunho((atual) => ({ ...atual, ...mudanca }));
  return <Contexto value={[rascunho, mudar]}>{children}</Contexto>;
}

export function useRascunhoDoCadastro() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o RascunhoDoCadastroProvider em volta da tela');
  return contexto;
}
