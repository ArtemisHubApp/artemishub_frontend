import { useEffect, useRef, useState } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { Dado } from '../componentes/Dado';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { mensagemDeFalha } from '../formularios/mensagens';
import { NomeDaConta } from '../formularios/NomeDaConta';

/** Minha conta: o nome pode mudar, o e-mail não, e o Sair. */
export function Conta() {
  const { usuaria, sair, enviando } = useSessao();
  const [erro, setErro] = useState<{ mensagem: string }>();
  /** Sair pode esperar uma troca de nome terminar: o botão mostra que o pedido foi aceito. */
  const [saindo, setSaindo] = useState(false);
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => aviso.current?.focus(), [erro]);

  async function aoSair() {
    setErro(undefined);
    setSaindo(true);
    try {
      await sair();
    } catch (falha) {
      setErro({ mensagem: `Você continua conectada. ${mensagemDeFalha(falha)}` });
    } finally {
      setSaindo(false);
    }
  }

  if (!usuaria) return null;
  return (
    <div className="flex max-w-180 flex-col gap-5">
      <TituloDeSecao titulo="Minha conta" />
      <Cartao>
        <h2 className="text-lg font-bold">Perfil</h2>
        <NomeDaConta key={usuaria.id} usuaria={usuaria} />
        <Dado rotulo="E-mail" valor={usuaria.email} />
      </Cartao>
      <Cartao>
        <h2 className="text-lg font-bold">Sessão</h2>
        {erro && (
          <Aviso variante="erro" ref={aviso}>
            {erro.mensagem}
          </Aviso>
        )}
        <Botao variante="contorno" carregando={saindo || enviando} onClick={() => void aoSair()}>
          Sair
        </Botao>
      </Cartao>
    </div>
  );
}
