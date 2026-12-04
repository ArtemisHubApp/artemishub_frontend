import { useCallback, useEffect, useRef, useState } from 'react';
import type { Perfil } from '../../dominio/perfil';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { usePortaPerfil } from './PerfilProvider';

export type EstadoDoPerfil = { carga: 'carregando' } | { carga: 'falha' } | { carga: 'pronta'; perfil: Perfil };

/** Lê o perfil ao montar; resposta velha é descartada. */
export function useLeituraDoPerfil() {
  const porta = usePortaPerfil();
  const [estado, setEstado] = useState<EstadoDoPerfil>({ carga: 'carregando' });
  const versao = useRef(0);

  const recarregar = useCallback(async () => {
    const minha = ++versao.current;
    try {
      const perfil = await porta.obter();
      if (minha === versao.current) setEstado({ carga: 'pronta', perfil });
    } catch (erro) {
      if (minha !== versao.current || deOutraSessao(erro)) return;
      setEstado((atual) => (atual.carga === 'pronta' ? atual : { carga: 'falha' }));
    }
  }, [porta]);

  useEffect(() => {
    // O estado só muda depois da resposta (await), como em useMeuCurriculo; o compilador não vê isso aqui.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void recarregar();
    return () => {
      versao.current += 1;
    };
  }, [recarregar]);

  /** Troca o perfil pelo que o backend devolveu; leitura em curso não sobrescreve. */
  const aplicar = useCallback((perfil: Perfil) => {
    versao.current += 1;
    setEstado({ carga: 'pronta', perfil });
  }, []);

  return { estado, recarregar, aplicar };
}
