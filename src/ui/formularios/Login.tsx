import { createContext, useContext, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { CAMINHO_DE_ENTRAR } from '../navegacao/caminhos';
import { useOndeEla } from '../navegacao/useOndeEla';
import { mensagemDoLogin } from './mensagens';

/**
 * O login vive acima da tela: se ela for a Criar conta e voltar, a resposta ainda a encontra; se
 * ficar fora, não é puxada de volta e a recusa é descartada.
 */
function useEstadoDoLogin() {
  const { entrar } = useSessao();
  const { pathname } = useLocation();
  const estaEm = useOndeEla();
  // Objeto novo a cada recusa, para o aviso receber o foco mesmo com o mesmo texto.
  const [erro, setErro] = useState<{ mensagem: string }>();
  if (erro && pathname !== CAMINHO_DE_ENTRAR) setErro(undefined);

  return {
    erro,
    async entrar(email: string, senha: string): Promise<void> {
      const naTela = () => estaEm([CAMINHO_DE_ENTRAR]);
      setErro(undefined);
      try {
        await entrar(email, senha, naTela);
      } catch (falha) {
        if (naTela()) setErro({ mensagem: mensagemDoLogin(falha) });
      }
    },
  };
}

const Contexto = createContext<ReturnType<typeof useEstadoDoLogin> | null>(null);

export function LoginProvider({ children }: { children: ReactNode }) {
  return <Contexto value={useEstadoDoLogin()}>{children}</Contexto>;
}

export function useLogin() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o LoginProvider em volta da tela');
  return contexto;
}
