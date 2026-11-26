import { Aviso } from './Aviso';
import { Botao } from './Botao';

/** Algo não carregou: diz o quê e oferece tentar de novo. */
export function FalhaDeConexao({ mensagem, aoTentar }: { mensagem: string; aoTentar: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <Aviso variante="erro">{mensagem}</Aviso>
      <Botao variante="contorno" onClick={aoTentar}>
        Tentar de novo
      </Botao>
    </div>
  );
}
