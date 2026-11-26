import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Usuaria } from '../../dominio/usuaria';
import { ContaCriadaSemSessao, SessaoNaoAberta } from '../erros';
import type { DadosDeCadastro, PortaSessao } from './PortaSessao';

type Estado =
  | { fase: 'carregando' | 'falha' }
  | { fase: 'anonima'; motivo?: 'saiu' | 'expirou' }
  | { fase: 'logada'; usuaria: Usuaria };

function useEstadoDaSessao(porta: PortaSessao) {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });
  /** Cada mudança de sessão ganha um número; resposta de um número antigo é ignorada. */
  const ultima = useRef(0);

  const conferir = useCallback(() => {
    const minha = ++ultima.current;
    porta.obterUsuaria().then(
      (usuaria) => {
        if (minha === ultima.current) setEstado(usuaria ? { fase: 'logada', usuaria } : { fase: 'anonima' });
      },
      // Sem resposta não dá para saber se há sessão: não é o mesmo que estar deslogada.
      () => {
        if (minha === ultima.current) setEstado({ fase: 'falha' });
      },
    );
  }, [porta]);

  useEffect(
    () =>
      porta.aoExpirar(() => {
        setEstado((atual) => {
          if (atual.fase !== 'logada') return atual;
          ultima.current += 1;
          return { fase: 'anonima', motivo: 'expirou' };
        });
      }),
    [porta],
  );

  useEffect(conferir, [conferir]);

  const acoes = useMemo(() => {
    async function entrar(email: string, senha: string): Promise<void> {
      const minha = ++ultima.current;
      try {
        await porta.entrar(email, senha);
        const usuaria = await porta.obterUsuaria();
        if (minha !== ultima.current) return;
        if (!usuaria) throw new SessaoNaoAberta();
        setEstado({ fase: 'logada', usuaria });
      } catch (erro) {
        if (minha === ultima.current) throw erro;
      }
    }

    return {
      entrar,
      async criarConta(dados: DadosDeCadastro): Promise<void> {
        await porta.cadastrar(dados);
        try {
          await entrar(dados.email, dados.senha);
        } catch {
          throw new ContaCriadaSemSessao();
        }
      },
      /** Só limpa quando a API confirma: o cookie é dela, e fingir que saiu deixaria a conta aberta. */
      async sair(): Promise<void> {
        await porta.sair();
        ultima.current += 1;
        setEstado({ fase: 'anonima', motivo: 'saiu' });
      },
      tentarDeNovo(): void {
        setEstado({ fase: 'carregando' });
        conferir();
      },
    };
  }, [porta, conferir]);

  return useMemo(
    () => ({
      usuaria: estado.fase === 'logada' ? estado.usuaria : null,
      carregando: estado.fase === 'carregando',
      falha: estado.fase === 'falha',
      saiu: estado.fase === 'anonima' && estado.motivo === 'saiu',
      expirou: estado.fase === 'anonima' && estado.motivo === 'expirou',
      ...acoes,
    }),
    [estado, acoes],
  );
}

const ContextoDaSessao = createContext<ReturnType<typeof useEstadoDaSessao> | null>(null);
const ContextoDaPorta = createContext<PortaSessao | null>(null);

export function SessaoProvider({ porta, children }: { porta: PortaSessao; children: ReactNode }) {
  const sessao = useEstadoDaSessao(porta);
  return (
    <ContextoDaPorta value={porta}>
      <ContextoDaSessao value={sessao}>{children}</ContextoDaSessao>
    </ContextoDaPorta>
  );
}

function exigir<T>(valor: T | null): T {
  if (!valor) throw new Error('Falta o SessaoProvider em volta do app');
  return valor;
}

export function useSessao() {
  return exigir(useContext(ContextoDaSessao));
}

export function usePortaSessao(): PortaSessao {
  return exigir(useContext(ContextoDaPorta));
}
