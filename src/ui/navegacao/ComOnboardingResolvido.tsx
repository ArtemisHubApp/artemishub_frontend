import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { CAMINHO_DO_ONBOARDING } from './caminhos';

/**
 * Leva ao onboarding uma vez por sessão, quando ela ainda não o viu. Carregando ou com falha, não
 * segura a tela; quem chegou a um destino pedido antes do login fica nele.
 */
export function ComOnboardingResolvido() {
  const { estado, jaOferecido, marcarOferecido } = usePerfilDaConta();
  const { state } = useLocation();
  const vindoDoLogin = Boolean((state as { vindoDoLogin?: boolean } | null)?.vindoDoLogin);
  const levar = estado.carga === 'pronta' && estado.perfil.onboarding === null && !jaOferecido && !vindoDoLogin;

  useEffect(() => {
    if (levar) marcarOferecido();
  }, [levar, marcarOferecido]);

  if (levar) return <Navigate to={CAMINHO_DO_ONBOARDING} replace />;
  return <Outlet />;
}
