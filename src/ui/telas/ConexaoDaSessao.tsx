import { useEffect, useRef } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';
import { Cartao } from '../componentes/Cartao';
import { EstruturaPublica } from '../componentes/EstruturaPublica';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { mensagemDeFalha, semResposta } from '../formularios/mensagens';
import { focarTela } from '../navegacao/useTrocaDeTela';

/** Enquanto não se sabe se há sessão: nem o login nem a tela pedida. */
export function ConexaoDaSessao() {
  const { falha, tentarDeNovo } = useSessao();
  const tentou = useRef(false);

  // Quando a tentativa dá certo, esta tela sai e o foco vai para a que entrou.
  useEffect(
    () => () => {
      if (tentou.current) setTimeout(focarTela);
    },
    [],
  );

  function aoTentar() {
    tentou.current = true;
    // O botão vai sumir; o `main` fica durante a espera e numa nova falha.
    document.querySelector('main')?.focus();
    tentarDeNovo();
  }

  return (
    <EstruturaPublica>
      {falha ? (
        <Cartao>
          <TituloDeSecao titulo={semResposta(falha.erro) ? 'Sem conexão' : 'Algo deu errado'} />
          <FalhaDeConexao mensagem={mensagemDeFalha(falha.erro)} aoTentar={aoTentar} />
        </Cartao>
      ) : (
        <div className="text-center">
          <Aviso variante="informacao">Carregando…</Aviso>
        </div>
      )}
    </EstruturaPublica>
  );
}
