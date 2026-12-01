import { useCallback, useEffect, useRef, useState } from 'react';
import type { Curriculo } from '../../dominio/curriculo';
import { useConversasDaConta } from '../oraculo/ConversasDaConta';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { useOraculo } from '../oraculo/OraculoProvider';
import { useSessao } from '../sessao/Sessao';

export type MeuCurriculo =
  | { carga: 'carregando' }
  | { carga: 'falha'; erro: unknown }
  /** `curriculo` null: não há. */
  | { carga: 'pronta'; curriculo: Curriculo | null };

/** O currículo guardado da conta da tela, só na memória dela. */
export function useMeuCurriculo() {
  const { curriculo: porta } = useOraculo();
  const { conta, abertas } = useConversasDaConta();
  const { conferirConta, curriculoNoAr } = useSessao();
  const [estado, setEstado] = useState<MeuCurriculo>({ carga: 'carregando' });
  const versao = useRef(0);

  const carregar = useCallback(async () => {
    const minha = ++versao.current;
    try {
      const curriculo = await porta.obter();
      // Só há o que proteger quando veio texto; sem ele, a volta à aba já confere a conta.
      if (curriculo) await conferirConta(conta);
      if (minha === versao.current) setEstado({ carga: 'pronta', curriculo });
    } catch (erro) {
      if (minha !== versao.current || deOutraSessao(erro)) return;
      // Já havendo o que mostrar, fica.
      setEstado((atual) => (atual.carga === 'pronta' ? atual : { carga: 'falha', erro }));
    }
  }, [porta, conta, conferirConta]);

  useEffect(() => {
    void carregar();
    return () => {
      versao.current += 1;
    };
  }, [carregar]);

  async function apagar(): Promise<void> {
    await conferirConta(conta);
    const fim = curriculoNoAr();
    try {
      await porta.apagar();
      versao.current += 1;
      abertas.curriculoApagado();
      setEstado({ carga: 'pronta', curriculo: null });
    } finally {
      fim();
    }
  }

  return { estado, carregar, apagar };
}
