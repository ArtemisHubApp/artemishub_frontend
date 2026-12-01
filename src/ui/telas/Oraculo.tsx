import { Aviso } from '../componentes/Aviso';
import { TituloDeSecao } from '../componentes/TituloDeSecao';

/** Por enquanto só a abertura aprovada; a conversa com a Artemis entra na próxima entrega. */
export function Oraculo() {
  return (
    <div className="flex flex-col gap-7">
      <TituloDeSecao
        sobretitulo="Mentoria com IA"
        titulo="Oráculo de Carreira"
        descricao="Descubra quanto o mercado paga, conheça seus direitos e chegue mais preparada à sua próxima conversa."
      />
      <Aviso variante="informacao">A conversa com a Artemis está em construção.</Aviso>
    </div>
  );
}
