import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Alvo } from '../../dominio/perfil';
import type { CodigoDeEtapa, EstadoDaEtapa, EtapaGuardada } from '../../dominio/plano';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { useSessao } from '../sessao/Sessao';
import { usePortaPlano } from './PlanoProvider';

export type EstadoDoPlano = { carga: 'carregando' } | { carga: 'falha' } | { carga: 'pronta'; etapas: EtapaGuardada[] };

interface ValorDoPlano {
  estado: EstadoDoPlano;
  /** Muda na hora; se a gravação falhar, só aquela etapa volta e `erroAoSalvar` liga. */
  mudar(alvo: Alvo, etapa: CodigoDeEtapa, estado: EstadoDaEtapa): void;
  erroAoSalvar: boolean;
  recarregar(): void;
}

const Contexto = createContext<ValorDoPlano | null>(null);

const chaveDe = (alvo: Alvo, etapa: CodigoDeEtapa) => `${alvo}/${etapa}`;

function com(etapas: EtapaGuardada[], nova: EtapaGuardada): EtapaGuardada[] {
  const resto = etapas.filter((e) => !(e.alvo === nova.alvo && e.etapa === nova.etapa));
  return [...resto, nova];
}

/**
 * As etapas da conta da tela, só na memória e lidas uma vez: o Início e o cartão do menu leem daqui.
 * Monte de novo (`key`) quando a conta mudar.
 */
export function PlanoDaConta({ children }: { children: ReactNode }) {
  const porta = usePortaPlano();
  const { usuaria, conferirConta } = useSessao();
  const conta = usuaria?.id ?? '';
  const [estado, setEstado] = useState<EstadoDoPlano>({ carga: 'carregando' });
  const [erroAoSalvar, setErroAoSalvar] = useState(false);
  const leitura = useRef(0);
  /** O último pedido de cada etapa e o último estado que o backend confirmou (ou que veio na leitura). */
  const ultimos = useRef(new Map<string, number>());
  const confirmados = useRef(new Map<string, EstadoDaEtapa>());
  const pedidos = useRef(0);

  const recarregar = useCallback(async () => {
    const minha = ++leitura.current;
    try {
      const etapas = await porta.obter();
      if (minha !== leitura.current) return;
      confirmados.current = new Map(etapas.map((e) => [chaveDe(e.alvo, e.etapa), e.estado]));
      setEstado({ carga: 'pronta', etapas });
    } catch (erro) {
      if (minha !== leitura.current || deOutraSessao(erro)) return;
      setEstado((atual) => (atual.carga === 'pronta' ? atual : { carga: 'falha' }));
    }
  }, [porta]);

  useEffect(() => {
    // O estado só muda depois da resposta (await), como em useLeituraDoPerfil.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void recarregar();
    return () => {
      leitura.current += 1;
    };
  }, [recarregar]);

  const mudar = useCallback(
    (alvo: Alvo, etapa: CodigoDeEtapa, novo: EstadoDaEtapa) => {
      const chave = chaveDe(alvo, etapa);
      const meu = ++pedidos.current;
      ultimos.current.set(chave, meu);
      setErroAoSalvar(false);
      setEstado((atual) =>
        atual.carga === 'pronta' ? { ...atual, etapas: com(atual.etapas, { alvo, etapa, estado: novo }) } : atual,
      );
      // Com o cookie de outra conta (outra aba), nada é gravado: `ContaTrocada` cai em `deOutraSessao`.
      conferirConta(conta)
        .then(() => porta.mudar(alvo, etapa, novo))
        .then(
          () => {
            confirmados.current.set(chave, novo);
          },
          (erro: unknown) => {
            // Só o último pedido da etapa decide, e só ela volta; as outras etapas ficam como estão.
            if (ultimos.current.get(chave) !== meu || deOutraSessao(erro)) return;
            const anterior = confirmados.current.get(chave) ?? 'nao_iniciada';
            setEstado((atual) =>
              atual.carga === 'pronta'
                ? { ...atual, etapas: com(atual.etapas, { alvo, etapa, estado: anterior }) }
                : atual,
            );
            setErroAoSalvar(true);
          },
        );
    },
    [porta, conta, conferirConta],
  );

  const valor = useMemo(() => ({ estado, mudar, erroAoSalvar, recarregar }), [estado, mudar, erroAoSalvar, recarregar]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePlano(): ValorDoPlano {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o PlanoDaConta em volta da tela');
  return contexto;
}
