import { useConsentimento } from '../../aplicacao/sessao/useConsentimento';
import { Aviso } from '../componentes/Aviso';
import { Cartao } from '../componentes/Cartao';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { CAMINHO_DE_CRIAR_CONTA } from '../navegacao/caminhos';
import { focarTela } from '../navegacao/useTrocaDeTela';

/** Pública: a pessoa lê o texto antes de se cadastrar. */
export function Privacidade() {
  const { texto, falhou, tentarDeNovo } = useConsentimento();
  function aoTentar() {
    focarTela(); // o botão vai sumir: o foco fica no título
    tentarDeNovo();
  }

  return (
    <Cartao>
      <TituloDeSecao titulo="Aviso de Privacidade" />
      {falhou && <FalhaDeConexao mensagem="Não foi possível carregar o aviso." aoTentar={aoTentar} />}
      {!falhou && texto === undefined && <Aviso variante="informacao">Carregando…</Aviso>}
      {texto !== undefined && <p className="leading-relaxed wrap-anywhere whitespace-pre-line">{texto}</p>}
      <LinkDeTexto para={CAMINHO_DE_CRIAR_CONTA}>Voltar</LinkDeTexto>
    </Cartao>
  );
}
