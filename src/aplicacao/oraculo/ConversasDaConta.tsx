import { createContext, useContext, useState, type ReactNode } from 'react';
import { useSessao } from '../sessao/Sessao';
import { criarConversasAbertas } from './conversasAbertas';
import { criarListaDeConversas } from './listaDeConversas';
import { naContaDaTela } from './naContaDaTela';
import { useOraculo } from './OraculoProvider';

function useCriarConversasDaConta(conta: string) {
  const { porta, curriculo, rascunhos } = useOraculo();
  const { conferirConta, perguntaNoAr, curriculoNoAr } = useSessao();
  const [valor] = useState(() => {
    const conferir = () => conferirConta(conta);
    const lista = criarListaDeConversas((cursor) => naContaDaTela(conferir, () => porta.listar(cursor)));
    const abertas = criarConversasAbertas({
      porta,
      curriculo,
      aoGravarCurriculo: curriculoNoAr,
      conta,
      conferir,
      rascunhos,
      aoMudarALista: lista.atualizarSeAberta,
      aoApagar: (id) => {
        lista.remover(id);
        lista.atualizarSeAberta();
      },
      aoPerguntar: perguntaNoAr,
    });
    return { conta, rascunhos, lista, abertas };
  });
  return valor;
}

const Contexto = createContext<ReturnType<typeof useCriarConversasDaConta> | null>(null);

/**
 * Das telas logadas de uma conta: a espera por uma resposta continua se ela for a outra tela, e nada
 * disso passa para outra conta. Monte de novo (`key`) quando a conta mudar.
 */
export function ConversasDaConta({ conta, children }: { conta: string; children: ReactNode }) {
  return <Contexto value={useCriarConversasDaConta(conta)}>{children}</Contexto>;
}

export function useConversasDaConta() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o ConversasDaConta em volta da tela');
  return contexto;
}
