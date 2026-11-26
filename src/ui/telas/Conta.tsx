import { useEffect, useRef, useState } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { FormularioDoNome } from '../formularios/FormularioDoNome';
import { mensagemDeFalha } from '../formularios/mensagens';

/** Minha conta: o nome pode mudar, o e-mail não, e o Sair. */
export function Conta() {
  const { usuaria, sair, enviando } = useSessao();
  const [erro, setErro] = useState<{ mensagem: string }>();
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => aviso.current?.focus(), [erro]);

  async function aoSair() {
    setErro(undefined);
    try {
      await sair();
    } catch (falha) {
      setErro({ mensagem: `Você continua conectada. ${mensagemDeFalha(falha)}` });
    }
  }

  if (!usuaria) return null;
  return (
    <div className="flex max-w-180 flex-col gap-5">
      <TituloDeSecao titulo="Minha conta" />
      <Cartao>
        <h2 className="text-lg font-bold">Perfil</h2>
        <FormularioDoNome key={usuaria.id} usuaria={usuaria} />
        <dl className="w-full wrap-anywhere">
          <dt className="font-bold text-marca">E-mail</dt>
          <dd>{usuaria.email}</dd>
        </dl>
      </Cartao>
      <Cartao>
        <h2 className="text-lg font-bold">Sessão</h2>
        {erro && (
          <Aviso variante="erro" ref={aviso}>
            {erro.mensagem}
          </Aviso>
        )}
        <Botao variante="contorno" carregando={enviando} onClick={() => void aoSair()}>
          Sair
        </Botao>
      </Cartao>
    </div>
  );
}
