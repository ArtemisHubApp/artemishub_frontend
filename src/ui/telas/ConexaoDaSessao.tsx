import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';
import { Cartao } from '../componentes/Cartao';
import { EstruturaPublica } from '../componentes/EstruturaPublica';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { SEM_CONEXAO } from '../formularios/mensagens';

/** Enquanto não se sabe se há sessão: nem o login nem a tela pedida. */
export function ConexaoDaSessao() {
  const { carregando, tentarDeNovo } = useSessao();
  return (
    <EstruturaPublica>
      {carregando ? (
        <div className="text-center">
          <Aviso variante="informacao">Carregando…</Aviso>
        </div>
      ) : (
        <Cartao>
          <TituloDeSecao titulo="Sem conexão" />
          <FalhaDeConexao mensagem={SEM_CONEXAO} aoTentar={tentarDeNovo} />
        </Cartao>
      )}
    </EstruturaPublica>
  );
}
