import { partesDoTexto } from '../../dominio/links';

const AUTORAS = {
  usuaria: { nome: 'Você', lado: 'items-end', balao: 'bg-destaque' },
  artemis: { nome: 'Artemis', lado: 'items-start', balao: 'border border-borda bg-superficie' },
} as const;

interface PropsDaMensagem {
  autora: keyof typeof AUTORAS;
  texto: string;
}

/** Texto puro, com as quebras de linha; só endereços https viram link. Nada é lido como HTML. */
export function Mensagem({ autora, texto }: PropsDaMensagem) {
  const { nome, lado, balao } = AUTORAS[autora];
  return (
    <div className={`flex flex-col gap-1 ${lado}`}>
      <span className="text-xs font-bold text-texto-suave">{nome}</span>
      <p className={`max-w-[92%] rounded-cartao px-4 py-3 leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] ${balao}`}>
        {partesDoTexto(texto).map((parte, indice) =>
          parte.link ? (
            // scroll-mb: com o foco, o link não fica atrás do campo de pergunta fixo.
            <a key={indice} href={parte.texto} target="_blank" rel="noopener noreferrer" className="scroll-mb-64 underline underline-offset-4">
              {parte.texto}
            </a>
          ) : (
            parte.texto
          ),
        )}
      </p>
    </div>
  );
}
