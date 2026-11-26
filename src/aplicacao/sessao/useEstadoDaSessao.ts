import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ContaCriadaSemSessao } from '../erros';
import { abridorDeSessao } from './abridorDeSessao';
import type { Estado } from './estado';
import type { DadosDeCadastro, PortaSessao } from './PortaSessao';

export function useEstadoDaSessao(porta: PortaSessao) {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });
  /** Cada mudança de sessão ganha um número; resposta de um número antigo é ignorada. */
  const ultima = useRef(0);
  /** A operação que grava o cookie, enquanto não volta. */
  const gravandoCookie = useRef<Promise<void> | null>(null);
  const [enviando, setEnviando] = useState(false);

  const conferir = useCallback(() => {
    const minha = ++ultima.current;
    porta.obterUsuaria().then(
      (usuaria) => {
        if (minha === ultima.current) setEstado(usuaria ? { fase: 'logada', usuaria } : { fase: 'anonima' });
      },
      // Sem resposta não dá para saber se há sessão: não é o mesmo que estar deslogada.
      (erro: unknown) => {
        if (minha === ultima.current) setEstado({ fase: 'falha', erro });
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
    const abrir = abridorDeSessao(porta, setEstado);

    /*
     * Login e cadastro gravam o cookie: um de cada vez, senão a resposta atrasada de um deixaria o
     * cookie de uma conta com a tela de outra. O segundo pedido é ignorado.
     */
    async function umaPorVez(operacao: () => Promise<void>): Promise<void> {
      if (gravandoCookie.current) return;
      const execucao = operacao();
      gravandoCookie.current = execucao.catch(() => {});
      setEnviando(true);
      try {
        await execucao;
      } finally {
        gravandoCookie.current = null;
        setEnviando(false);
      }
    }

    return {
      entrar: (email: string, senha: string, aindaEsperando: () => boolean) =>
        umaPorVez(async () => {
          await abrir(email, senha, aindaEsperando);
        }),
      /** Entra sozinha só enquanto `aindaEsperando`. */
      criarConta: (dados: DadosDeCadastro, aindaEsperando: () => boolean) =>
        umaPorVez(async () => {
          await porta.cadastrar(dados);
          const entrou = aindaEsperando() && (await abrir(dados.email, dados.senha, aindaEsperando).catch(() => false));
          if (!entrou) throw new ContaCriadaSemSessao();
        }),
      /** Só limpa quando a API confirma: o cookie é dela, e fingir que saiu deixaria a conta aberta. */
      async sair(): Promise<void> {
        // Depois do login pendente, para o cookie dele não chegar depois da saída.
        await gravandoCookie.current;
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
      /** Por que não deu para saber se há sessão. */
      falha: estado.fase === 'falha' ? { erro: estado.erro } : null,
      saiu: estado.fase === 'anonima' && estado.motivo === 'saiu',
      expirou: estado.fase === 'anonima' && estado.motivo === 'expirou',
      /** Há um login ou cadastro sem resposta: os envios ficam bloqueados. */
      enviando,
      ...acoes,
    }),
    [estado, enviando, acoes],
  );
}
