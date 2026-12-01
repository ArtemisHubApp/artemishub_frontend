import { useEffect } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';

/**
 * Ao voltar para a aba ou para a janela, confere se o cookie ainda é da conta na tela: outra aba pode
 * ter entrado com outra conta, ou saído.
 */
export function useContaDaAba(conta: string): void {
  const { conferirConta } = useSessao();
  useEffect(() => {
    const conferir = () => {
      // Sem resposta, a tela fica como está; o próximo envio confere de novo.
      if (document.visibilityState === 'visible') conferirConta(conta).catch(() => {});
    };
    document.addEventListener('visibilitychange', conferir);
    window.addEventListener('focus', conferir);
    return () => {
      document.removeEventListener('visibilitychange', conferir);
      window.removeEventListener('focus', conferir);
    };
  }, [conta, conferirConta]);
}
