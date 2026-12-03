import { useCallback, useEffect, useRef, useState } from 'react';
import { primeiraSemResposta, respondida, type Perfil } from '../../dominio/perfil';
import { useEnvioUnico } from '../useEnvioUnico';
import { usePerfilDaConta } from './PerfilDaConta';

/** 0 boas-vindas, 1 a 6 perguntas, 7 extra (dados de impacto), 8 resumo. */
export const PASSO_EXTRA = 7;
export const PASSO_DO_RESUMO = 8;

export type Saida = 'inicio' | 'conta';

interface Inicio {
  pergunta: number | null;
  voltarParaConta: boolean;
}

function passoInicial(perfil: Perfil, { pergunta }: Inicio): number {
  if (pergunta !== null) return pergunta;
  if (perfil.onboarding === null) return 0;
  return primeiraSemResposta(perfil) ?? PASSO_DO_RESUMO;
}

/**
 * O fluxo do onboarding sobre o perfil já lido. "Continuar" grava o perfil inteiro e só então avança;
 * sem resposta, avança sem gravar. `aoSair` recebe para onde ela vai quando o fluxo acaba ou é deixado.
 */
export function useOnboarding(perfilInicial: Perfil, inicio: Inicio, aoSair: (destino: Saida) => void) {
  const { salvar, marcarOferecido } = usePerfilDaConta();
  const { enviando, enviar } = useEnvioUnico();
  const [passo, setPasso] = useState(() => passoInicial(perfilInicial, inicio));
  const [rascunho, setRascunho] = useState(perfilInicial);
  const [revisando, setRevisando] = useState(false);
  const [falha, setFalha] = useState<unknown>(null);
  const ofereceu = useRef(false);

  // Abrir já conta como oferecido: fechar a aba no meio dá no mesmo que "Terminar depois".
  useEffect(() => {
    if (ofereceu.current || perfilInicial.onboarding !== null) return;
    ofereceu.current = true;
    marcarOferecido();
    salvar({ ...perfilInicial, onboarding: 'dispensado' }).then(
      (salvo) => setRascunho((atual) => ({ ...atual, onboarding: salvo.onboarding })),
      () => {},
    );
  }, [perfilInicial, salvar, marcarOferecido]);

  const mudar = useCallback((parcial: Partial<Perfil>) => {
    setFalha(null);
    setRascunho((atual) => ({ ...atual, ...parcial }));
  }, []);

  function seguir() {
    if (inicio.voltarParaConta) return aoSair('conta');
    if (revisando) {
      setRevisando(false);
      return setPasso(PASSO_DO_RESUMO);
    }
    setPasso((atual) => Math.min(atual + 1, PASSO_DO_RESUMO));
  }

  async function gravar(perfil: Perfil): Promise<boolean> {
    try {
      const salvo = await salvar(perfil);
      // Outra aba pode ter concluído: o backend nunca volta atrás, e o rascunho fica com o que valeu.
      setRascunho((atual) => ({ ...atual, onboarding: salvo.onboarding }));
      setFalha(null);
      return true;
    } catch (erro) {
      setFalha(erro);
      return false;
    }
  }

  const continuar = () =>
    enviar(async () => {
      if (passo >= 1 && passo <= 6 && respondida(rascunho, passo)) {
        if (!(await gravar(rascunho))) return;
      }
      seguir();
    });

  function pular() {
    setFalha(null);
    seguir();
  }

  function voltar() {
    setFalha(null);
    if (inicio.voltarParaConta) return aoSair('conta');
    if (revisando) {
      setRevisando(false);
      return setPasso(PASSO_DO_RESUMO);
    }
    setPasso((atual) => Math.max(atual - 1, 0));
  }

  function irPara(numero: number) {
    setFalha(null);
    setRevisando(true);
    setPasso(numero);
  }

  /** Depois do extra (compartilhado ou pulado). */
  function aposOExtra() {
    seguir();
  }

  const terminarDepois = () =>
    enviar(async () => {
      // Sem esperar sucesso: o fluxo já foi oferecido e não reabre nesta sessão.
      await salvar({ ...rascunho, onboarding: rascunho.onboarding ?? 'dispensado' }).catch(() => {});
      aoSair('inicio');
    });

  const concluir = () =>
    enviar(async () => {
      if (await gravar({ ...rascunho, onboarding: 'concluido' })) aoSair('inicio');
    });

  return {
    passo,
    rascunho,
    revisando,
    enviando,
    falha,
    mudar,
    continuar,
    pular,
    voltar,
    irPara,
    aposOExtra,
    terminarDepois,
    concluir,
    comecar: () => setPasso(1),
  };
}
