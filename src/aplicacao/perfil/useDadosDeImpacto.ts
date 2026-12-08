import { useCallback, useEffect, useRef, useState } from 'react';
import { IMPACTO_VAZIO, type DadosDeImpacto } from '../../dominio/perfil';
import { ConsentimentoDesatualizado } from '../erros';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { useSessao } from '../sessao/Sessao';
import { usePortaPerfil } from './PerfilProvider';
import type { ImpactoGuardado } from './PortaPerfil';

export type EstadoDoImpacto =
  | { carga: 'carregando' }
  | { carga: 'falha' }
  | { carga: 'pronta'; guardado: ImpactoGuardado };

const algumaResposta = (dados: DadosDeImpacto) => Object.values(dados).some((valor) => valor !== null);

/**
 * Os dados de impacto, só na tela que os mostra (a extra e o bloco de Minha conta): nunca no perfil
 * da conta. O texto da autorização vem do backend.
 */
export function useDadosDeImpacto() {
  const porta = usePortaPerfil();
  const { usuaria, conferirConta } = useSessao();
  const conta = usuaria?.id ?? '';
  const [estado, setEstado] = useState<EstadoDoImpacto>({ carga: 'carregando' });
  const [rascunho, setRascunho] = useState<DadosDeImpacto>(IMPACTO_VAZIO);
  const [autorizou, setAutorizou] = useState(false);
  const versao = useRef(0);

  const recarregar = useCallback(async () => {
    const minha = ++versao.current;
    try {
      const guardado = await porta.obterImpacto();
      if (minha !== versao.current) return;
      setEstado({ carga: 'pronta', guardado });
      setRascunho(guardado.dados);
    } catch (erro) {
      if (minha !== versao.current || deOutraSessao(erro)) return;
      setEstado((atual) => (atual.carga === 'pronta' ? atual : { carga: 'falha' }));
    }
  }, [porta]);

  useEffect(() => {
    // O estado só muda depois da resposta (await); o compilador não vê isso aqui.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void recarregar();
    return () => {
      versao.current += 1;
    };
  }, [recarregar]);

  const mudar = useCallback(
    (parcial: Partial<DadosDeImpacto>) => setRascunho((atual) => ({ ...atual, ...parcial })),
    [],
  );

  /** 'texto-mudou': a autorização foi relida e desmarcada; ela precisa ler de novo. */
  async function compartilhar(): Promise<'ok' | 'texto-mudou'> {
    if (estado.carga !== 'pronta') throw new Error('Dados de impacto ainda não lidos');
    await conferirConta(conta);
    try {
      const guardado = await porta.compartilharImpacto(rascunho, estado.guardado.consentimento.versao);
      versao.current += 1;
      setEstado({ carga: 'pronta', guardado });
      return 'ok';
    } catch (erro) {
      if (!(erro instanceof ConsentimentoDesatualizado)) throw erro;
      setAutorizou(false);
      const respostas = rascunho;
      await recarregar();
      setRascunho(respostas);
      return 'texto-mudou';
    }
  }

  async function apagar(): Promise<void> {
    await conferirConta(conta);
    await porta.apagarImpacto();
    // Apagado é apagado: a tela não volta a mostrar as respostas se a releitura falhar.
    versao.current += 1;
    setEstado((atual) =>
      atual.carga === 'pronta'
        ? {
            carga: 'pronta',
            guardado: { ...atual.guardado, compartilhado: false, dados: IMPACTO_VAZIO, consentiuEm: null },
          }
        : atual,
    );
    setRascunho(IMPACTO_VAZIO);
    void recarregar();
  }

  return {
    estado,
    rascunho,
    autorizou,
    podeCompartilhar: autorizou && algumaResposta(rascunho),
    mudar,
    autorizar: setAutorizou,
    compartilhar,
    apagar,
    recarregar,
  };
}
