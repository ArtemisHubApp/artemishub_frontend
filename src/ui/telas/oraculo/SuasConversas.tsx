import { useRef } from 'react';
import { useNavigate } from 'react-router';
import { useConversas } from '../../../aplicacao/oraculo/useConversas';
import { Aviso } from '../../componentes/Aviso';
import { FalhaDeConexao } from '../../componentes/FalhaDeConexao';
import { ListaDeConversas } from '../../componentes/ListaDeConversas';
import { mensagemDeFalha } from '../../formularios/mensagens';
import { CAMINHO_DO_ORACULO } from '../../navegacao/abas';

export const caminhoDaConversa = (id?: string) => (id ? `${CAMINHO_DO_ORACULO}/${id}` : CAMINHO_DO_ORACULO);

/** A lista das conversas dela e os estados de carregar. */
export function SuasConversas({ atual, aoEscolher }: { atual?: string; aoEscolher?: () => void }) {
  const lista = useConversas();
  const raiz = useRef<HTMLDivElement>(null);
  const navegar = useNavigate();

  async function apagar(id: string) {
    await lista.apagar(id);
    // A conversa aberta deixou de existir: volta para a nova.
    if (id === atual) navegar(caminhoDaConversa(), { replace: true });
  }

  function tentarDeNovo() {
    // O botão vai sumir: o foco passa antes para um link da lista ("Nova conversa", se não há outro).
    raiz.current?.querySelector('a')?.focus();
    void lista.atualizar();
  }

  return (
    <div ref={raiz}>
      <ListaDeConversas
        conversas={lista.itens}
        atual={atual}
        caminho={caminhoDaConversa}
        aoEscolher={aoEscolher}
        temMais={lista.proximo !== null}
        carregandoMais={lista.carregandoMais}
        aoCarregarMais={() => void lista.carregarMais()}
        aoApagar={apagar}
      >
        {lista.carga === 'carregando' && <Aviso variante="informacao">Carregando conversas…</Aviso>}
        {lista.carga === 'falha' && <FalhaDeConexao mensagem={mensagemDeFalha(lista.falha)} aoTentar={tentarDeNovo} />}
        {lista.carga === 'pronta' && lista.itens.length === 0 && (
          <p className="text-base text-texto-suave">Você ainda não tem conversas.</p>
        )}
        {lista.falhaAoCarregarMais !== undefined && (
          <Aviso variante="erro">{mensagemDeFalha(lista.falhaAoCarregarMais)}</Aviso>
        )}
      </ListaDeConversas>
    </div>
  );
}
