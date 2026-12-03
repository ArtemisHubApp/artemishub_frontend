import { Navigate, Outlet, useLocation } from 'react-router';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { destinoInterno } from '../../dominio/destino';
import { ConexaoDaSessao } from '../telas/ConexaoDaSessao';
import { CAMINHO_DO_INICIO } from './abas';
import { CAMINHO_DE_ENTRAR } from './caminhos';

/** Telas logadas. Sem sessão, ou com outra conta (a chave remonta), nada da anterior sobra na tela. */
export function SoComSessao() {
  const { usuaria, carregando, falha, saiu } = useSessao();
  const { pathname, search, hash } = useLocation();
  if (carregando || falha) return <ConexaoDaSessao />;
  if (usuaria) return <Outlet key={usuaria.id} />;
  // Quem saiu de propósito não deixa o caminho para a próxima pessoa.
  const estado = saiu ? null : { voltarPara: `${pathname}${search}${hash}` };
  return <Navigate to={CAMINHO_DE_ENTRAR} replace state={estado} />;
}

/** Entrar e Criar conta: com sessão, segue para a rota pedida antes do login ou para o Início. */
export function SoSemSessao() {
  const { usuaria, carregando, falha } = useSessao();
  const { state } = useLocation();
  if (carregando || falha) return <ConexaoDaSessao />;
  if (!usuaria) return <Outlet />;
  const destino = destinoInterno(state?.voltarPara);
  // Um destino pedido vence o onboarding: ela chega aonde pediu.
  if (destino) return <Navigate to={destino} replace state={{ vindoDoLogin: true }} />;
  return <Navigate to={CAMINHO_DO_INICIO} replace />;
}
