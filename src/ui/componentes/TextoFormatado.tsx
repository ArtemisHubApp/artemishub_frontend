import { Fragment } from 'react';
import { blocosDoMarkdown, type Bloco, type Trecho } from '../../dominio/markdown';
import { LinkExterno } from './LinkExterno';

function Trechos({ trechos }: { trechos: Trecho[] }) {
  return trechos.map((trecho, indice) => {
    if (trecho.tipo === 'texto') return <Fragment key={indice}>{trecho.texto}</Fragment>;
    const dentro = <Trechos trechos={trecho.trechos} />;
    if (trecho.tipo === 'link') {
      return (
        <LinkExterno key={indice} endereco={trecho.endereco}>
          {dentro}
          {trecho.dominio && ` (${trecho.dominio})`}
        </LinkExterno>
      );
    }
    const Enfase = trecho.tipo === 'negrito' ? 'strong' : 'em';
    return <Enfase key={indice}>{dentro}</Enfase>;
  });
}

function BlocoDeTexto({ bloco }: { bloco: Bloco }) {
  if (bloco.tipo === 'lista') {
    const itens = bloco.itens.map((item, indice) => (
      <li key={indice} value={item.numero} className="whitespace-pre-wrap">
        <Trechos trechos={item.trechos} />
      </li>
    ));
    return bloco.ordenada ? (
      <ol className="flex list-decimal flex-col gap-1 pl-6">
        {itens}
      </ol>
    ) : (
      <ul className="flex list-disc flex-col gap-1 pl-5">{itens}</ul>
    );
  }
  // Todo título vira h3, abaixo do h2 do cartão da conversa: a resposta não muda a ordem dos títulos da tela.
  const Elemento = bloco.tipo === 'titulo' ? 'h3' : 'p';
  return (
    <Elemento className={`whitespace-pre-wrap ${bloco.tipo === 'titulo' ? 'text-base font-bold text-marca' : ''}`}>
      <Trechos trechos={bloco.trechos} />
    </Elemento>
  );
}

/** O Markdown das respostas, montado com elementos do React: nada é lido como HTML. */
export function TextoFormatado({ texto }: { texto: string }) {
  return (
    <div className="flex flex-col gap-3">
      {blocosDoMarkdown(texto).map((bloco, indice) => (
        <BlocoDeTexto key={indice} bloco={bloco} />
      ))}
    </div>
  );
}
