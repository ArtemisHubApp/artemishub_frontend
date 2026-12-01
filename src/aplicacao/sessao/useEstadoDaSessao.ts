import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ContaCriadaSemSessao, ContaTrocada, ErroApi, SaidaEmAndamento } from '../erros';
import { abridorDeSessao } from './abridorDeSessao';
import { conferenteDeConta } from './conferenteDeConta';
import { comDuvida, semCulparConexao, type Estado } from './estado';
import type { DadosDeCadastro, PortaSessao } from './PortaSessao';
import { renomeadorDeConta } from './renomeadorDeConta';

export function useEstadoDaSessao(porta: PortaSessao) {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });
  /** Cada mudança de sessão ganha um número; resposta de um número antigo é ignorada. */
  const ultima = useRef(0);
  /** Há um login, cadastro ou saída em andamento, ou esperando a vez. */
  const emEnvio = useRef(false);
  /** O que está gravando o cookie, enquanto não volta. */
  const gravandoCookie = useRef<Promise<void> | null>(null);
  const [enviando, setEnviando] = useState(false);
  const saida = useRef<Promise<void> | null>(null);
  const perguntasNoAr = useRef(0);
  const curriculosNoAr = useRef(0);
  /** Troca de nome sem resposta, marcada com a conta dela para não valer para a próxima. */
  const salvamento = useRef<{ conta: string; resultado: Promise<string> } | null>(null);
  const [contaSalvando, setContaSalvando] = useState<string | null>(null);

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
    const conferirConta = conferenteDeConta(porta, setEstado, () => {
      if (curriculosNoAr.current > 0) return 'curriculoTalvezGravado';
      return perguntasNoAr.current > 0 ? 'perguntaTalvezGravada' : 'semGravar';
    });
    const salvarNome = renomeadorDeConta(porta, setEstado, () => saida.current !== null, conferirConta);

    /*
     * Login, cadastro e saída gravam o cookie: um de cada vez, senão a resposta atrasada de um deixaria
     * o cookie de uma conta com a tela de outra. O segundo pedido é ignorado; uma troca de nome ainda no
     * ar é esperada (a sessão pode ter vencido por outra rota com ela pendente).
     */
    async function umaPorVez(operacao: () => Promise<void>): Promise<void> {
      if (emEnvio.current) return;
      emEnvio.current = true;
      setEnviando(true);
      // Uma verificação ainda sem resposta deixa de valer.
      ultima.current += 1;
      try {
        while (gravandoCookie.current) await gravandoCookie.current;
        const execucao = operacao();
        gravandoCookie.current = execucao.catch(() => {});
        await execucao;
      } finally {
        gravandoCookie.current = null;
        emEnvio.current = false;
        setEnviando(false);
      }
    }

    /** A troca de nome também entra na fila do cookie, para `sair` esperar por ela; não bloqueia botões. */
    function naFila<T>(operacao: () => Promise<T>): Promise<T> {
      const execucao = operacao();
      const liberar = () => {
        if (gravandoCookie.current === vez) gravandoCookie.current = null;
      };
      const vez: Promise<void> = execucao.then(liberar, liberar);
      gravandoCookie.current = vez;
      return execucao;
    }

    return {
      entrar: (email: string, senha: string, aindaEsperando: () => boolean) =>
        umaPorVez(async () => {
          await abrir(email, senha, aindaEsperando);
        }),
      /** Entra sozinha só enquanto `aindaEsperando`. */
      criarConta: (dados: DadosDeCadastro, aindaEsperando: () => boolean) =>
        umaPorVez(async () => {
          try {
            await porta.cadastrar(dados);
          } catch (erro) {
            if (erro instanceof ErroApi && !erro.rede) setEstado(semCulparConexao);
            throw erro;
          }
          const esperando = aindaEsperando();
          // Sem login em seguida, só o cadastro respondeu.
          if (!esperando) setEstado(semCulparConexao);
          const entrou = esperando && (await abrir(dados.email, dados.senha, aindaEsperando).catch(() => false));
          if (!entrou) throw new ContaCriadaSemSessao();
        }),
      /** Falha se o cookie já é de outra conta (outra aba); a tela passa a mostrar a de agora. */
      conferirConta,
      /** Uma pergunta saiu: se a conta mudar antes do fim, ela pode ter sido gravada na anterior. */
      perguntaNoAr(): () => void {
        perguntasNoAr.current += 1;
        return () => {
          perguntasNoAr.current -= 1;
        };
      },
      /** O mesmo para uma mudança no currículo. */
      curriculoNoAr(): () => void {
        curriculosNoAr.current += 1;
        return () => {
          curriculosNoAr.current -= 1;
        };
      },
      /** Só limpa quando a API confirma: o cookie é dela, e fingir que saiu deixaria a conta aberta. */
      sair(conta: string): Promise<void> {
        // Quem pedir de novo recebe o mesmo resultado, com um pedido só.
        saida.current ??= (async () => {
          // Depois do login pendente, para o cookie dele não chegar depois da saída.
          while (gravandoCookie.current) await gravandoCookie.current;
          await umaPorVez(async () => {
            // Sair com o cookie de outra conta derrubaria a sessão dela. Sem conseguir conferir, sai:
            // quem pede para sair não pode ficar presa.
            await conferirConta(conta).catch((erro: unknown) => {
              if (erro instanceof ContaTrocada) throw erro;
            });
            await porta.sair();
            ultima.current += 1;
            setEstado({ fase: 'anonima', motivo: 'saiu' });
          });
        })().finally(() => {
          saida.current = null;
        });
        return saida.current;
      },
      /** Um pedido por vez; pedir de novo enquanto não volta dá o mesmo resultado. */
      renomear(conta: string, nome: string): Promise<string> {
        const emCurso = salvamento.current;
        if (emCurso?.conta === conta) return emCurso.resultado;
        // Com a saída pedida, nada mais é gravado.
        if (saida.current) return Promise.reject(new SaidaEmAndamento());
        const resultado = naFila(() => salvarNome(conta, nome)).finally(() => {
          if (salvamento.current?.resultado !== resultado) return;
          salvamento.current = null;
          setContaSalvando(null);
        });
        salvamento.current = { conta, resultado };
        setContaSalvando(conta);
        return resultado;
      },
      /** Confere o cookie sem trocar de tela, para o que ela digitou continuar lá. */
      async verificar(): Promise<void> {
        // Com um envio em andamento, a resposta dele é que decide.
        if (gravandoCookie.current) return;
        const minha = ++ultima.current;
        try {
          const usuaria = await porta.obterUsuaria();
          if (minha !== ultima.current) return;
          setEstado(usuaria ? { fase: 'logada', usuaria } : { fase: 'anonima', motivo: 'conferida' });
        } catch (erro) {
          if (minha === ultima.current) setEstado(comDuvida({ tipo: 'semConferir', erro }));
        }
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
      conferida: estado.fase === 'anonima' && estado.motivo === 'conferida',
      /** O cookie pode estar valendo sem a tela mostrar a sessão. */
      duvida: estado.fase === 'anonima' ? (estado.duvida ?? null) : null,
      contaTrocada: estado.fase === 'logada' ? estado.contaTrocada : undefined,
      /** Há um login, cadastro ou saída sem resposta: os envios ficam bloqueados. */
      enviando,
      salvandoNome: estado.fase === 'logada' && estado.usuaria.id === contaSalvando,
      ...acoes,
    }),
    [estado, enviando, contaSalvando, acoes],
  );
}
