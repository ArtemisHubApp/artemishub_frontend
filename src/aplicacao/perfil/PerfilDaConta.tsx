import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { PERFIL_VAZIO, type Perfil } from '../../dominio/perfil';
import { useSessao } from '../sessao/Sessao';
import { usePortaPerfil } from './PerfilProvider';
import { useLeituraDoPerfil } from './useLeituraDoPerfil';

import type { EstadoDoPerfil } from './useLeituraDoPerfil';

export type { EstadoDoPerfil };

interface ValorDoPerfil {
  estado: EstadoDoPerfil;
  /** Só na memória: o fluxo já foi oferecido nesta sessão, mesmo que gravar `dispensado` tenha falhado. */
  jaOferecido: boolean;
  marcarOferecido(): void;
  salvar(perfil: Perfil): Promise<Perfil>;
  apagar(): Promise<void>;
  recarregar(): Promise<void>;
}

const Contexto = createContext<ValorDoPerfil | null>(null);

/**
 * O perfil da conta da tela, só na memória. Nunca guarda os dados de impacto. Monte de novo (`key`)
 * quando a conta mudar.
 */
export function PerfilDaConta({ conta, children }: { conta: string; children: ReactNode }) {
  const porta = usePortaPerfil();
  const { conferirConta } = useSessao();
  const { estado, recarregar, aplicar } = useLeituraDoPerfil();
  const [jaOferecido, setJaOferecido] = useState(false);

  const salvar = useCallback(
    async (perfil: Perfil) => {
      await conferirConta(conta);
      const salvo = await porta.salvar(perfil);
      aplicar(salvo);
      return salvo;
    },
    [porta, conta, conferirConta, aplicar],
  );

  const apagar = useCallback(async () => {
    await conferirConta(conta);
    await porta.apagar();
    // O backend deixa as respostas vazias e o onboarding concluído; a releitura só confirma.
    aplicar({ ...PERFIL_VAZIO, onboarding: 'concluido' });
    void recarregar();
  }, [porta, conta, conferirConta, recarregar, aplicar]);

  const marcarOferecido = useCallback(() => setJaOferecido(true), []);

  const valor = useMemo(
    () => ({ estado, jaOferecido, marcarOferecido, salvar, apagar, recarregar }),
    [estado, jaOferecido, marcarOferecido, salvar, apagar, recarregar],
  );
  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePerfilDaConta(): ValorDoPerfil {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o PerfilDaConta em volta da tela');
  return contexto;
}
