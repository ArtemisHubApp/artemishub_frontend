import { useEffect, useRef, useState } from 'react';
import { ContaTrocada } from '../../aplicacao/erros';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { Dado } from '../componentes/Dado';
import { Aparencia } from '../conta/Aparencia';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { MinhasConversas } from '../conversas/MinhasConversas';
import { MeuCurriculo } from '../curriculo/MeuCurriculo';
import { mensagemDeFalha } from '../formularios/mensagens';
import { NomeDaConta } from '../formularios/NomeDaConta';
import { SeuPerfil } from '../onboarding/SeuPerfil';
import { SeusDadosDeImpacto } from '../onboarding/SeusDadosDeImpacto';

/** Minha conta: o nome pode mudar, o e-mail não, o perfil, os dados de impacto, o currículo, as conversas e o Sair. */
export function Conta() {
  const { usuaria, sair, enviando } = useSessao();
  const [erro, setErro] = useState<{ mensagem: string }>();
  /** Sair pode esperar uma troca de nome terminar: o botão mostra que o pedido foi aceito. */
  const [saindo, setSaindo] = useState(false);
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => aviso.current?.focus(), [erro]);

  async function aoSair(conta: string) {
    setErro(undefined);
    setSaindo(true);
    try {
      await sair(conta);
    } catch (falha) {
      // A conta mudou: quem avisa é a moldura, já com os dados da conta de agora.
      if (falha instanceof ContaTrocada) return;
      setErro({ mensagem: `Você continua conectada. ${mensagemDeFalha(falha)}` });
    } finally {
      setSaindo(false);
    }
  }

  if (!usuaria) return null;
  return (
    <div className="flex flex-col gap-5">
      <TituloDeSecao titulo="Minha conta" />
      <Cartao>
        <h2 className="text-lg font-bold">Sua conta</h2>
        <NomeDaConta key={usuaria.id} usuaria={usuaria} />
        <Dado rotulo="E-mail" valor={usuaria.email} />
      </Cartao>
      <SeuPerfil />
      <SeusDadosDeImpacto />
      <MeuCurriculo />
      <MinhasConversas />
      <Cartao>
        <h2 className="text-lg font-bold">Sessão</h2>
        {erro && (
          <Aviso variante="erro" ref={aviso}>
            {erro.mensagem}
          </Aviso>
        )}
        <Botao variante="contorno" carregando={saindo || enviando} onClick={() => void aoSair(usuaria.id)}>
          Sair
        </Botao>
      </Cartao>
      <Aparencia />
    </div>
  );
}
