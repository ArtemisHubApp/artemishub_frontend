import { Botao } from '../componentes/Botao';

interface Props {
  carregando: boolean;
  falhou: boolean;
  aoCarregar: () => void;
}

/** A próxima página da lista, pelo cursor da API. */
export function CarregarMais({ carregando, falhou, aoCarregar }: Props) {
  return (
    <div className="flex flex-col items-center gap-3">
      <Botao variante="contorno" carregando={carregando} onClick={aoCarregar}>
        Carregar mais
      </Botao>
      {falhou && (
        <p role="alert" className="font-bold text-acao">
          Não deu para carregar mais. Tente de novo.
        </p>
      )}
    </div>
  );
}
