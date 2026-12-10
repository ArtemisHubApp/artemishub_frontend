import { partesDoTexto } from '../../dominio/links';
import { LinkExterno } from './LinkExterno';
import { TextoFormatado } from './TextoFormatado';

const AUTORAS = {
  usuaria: { nome: 'Você', lado: 'items-end', balao: 'max-w-[80%] rounded-tr-sm bg-destaque font-medium text-marca' },
  artemis: { nome: 'Artemis', lado: 'items-start', balao: 'max-w-[90%] rounded-tl-sm bg-fundo text-texto' },
} as const;

interface PropsDaMensagem {
  autora: keyof typeof AUTORAS;
  texto: string;
}

/** O que ela digitou, sem formatação; só os endereços https viram link. */
function TextoLiteral({ texto }: { texto: string }) {
  return (
    <p className="whitespace-pre-wrap">
      {partesDoTexto(texto).map((parte, indice) =>
        parte.link ? (
          <LinkExterno key={indice} endereco={parte.texto}>
            {parte.texto}
          </LinkExterno>
        ) : (
          parte.texto
        ),
      )}
    </p>
  );
}

/** Uma fala: a da Artemis com o Markdown formatado, a da usuária como veio. Nada é lido como HTML. */
export function Mensagem({ autora, texto }: PropsDaMensagem) {
  const { nome, lado, balao } = AUTORAS[autora];
  const Conteudo = autora === 'artemis' ? TextoFormatado : TextoLiteral;
  return (
    <div className={`flex flex-col gap-1 ${lado}`}>
      <span className="text-sm font-bold text-texto-suave">{nome}</span>
      <div className={`rounded-campo p-4 ring-1 ring-inset ring-borda-peca text-[0.9375rem] leading-relaxed wrap-anywhere ${balao}`}>
        <Conteudo texto={texto} />
      </div>
    </div>
  );
}
