import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useEnvioDeCurriculo } from '../../aplicacao/curriculo/useEnvioDeCurriculo';
import { NOVA } from '../../aplicacao/oraculo/chat';
import { useConversa } from '../../aplicacao/oraculo/useConversa';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { useTelaLarga } from '../navegacao/useTelaLarga';
import { focarTela } from '../navegacao/useTrocaDeTela';
import { CartaoDaConversa } from './oraculo/CartaoDaConversa';
import { ColunaDasConversas } from './oraculo/ColunaDasConversas';
import { caminhoDaConversa } from './oraculo/SuasConversas';

/** A conversa com a Artemis: em /oraculo, uma nova; em /oraculo/:id, uma guardada. */
export function Oraculo() {
  const { id } = useParams();
  const chave = id ?? NOVA;
  const conversa = useConversa(chave);
  const curriculo = useEnvioDeCurriculo();
  const { envio } = curriculo;
  const telaLarga = useTelaLarga();
  const navegar = useNavigate();
  /** A conversa que acabou de nascer da nova continua a mesma região na tela. */
  const [nascida, setNascida] = useState<string>();
  /** Para uma conversa criada não puxar de volta quem já foi para outra tela. */
  const naTela = useRef<string | null>(chave);
  const anterior = useRef(chave);
  useEffect(() => {
    // Outra conversa descarta o envio; a que acabou de nascer da nova continua a mesma.
    if (anterior.current !== chave && !(anterior.current === NOVA && chave === nascida)) envio.fechar();
    // Saindo da conversa que nasceu da nova, ela deixa de contar como a mesma.
    if (anterior.current === nascida && chave !== nascida) setNascida(undefined);
    // O link usado para trocar de conversa pode ter sumido junto com a anterior.
    if (anterior.current !== chave && document.activeElement === document.body) focarTela();
    anterior.current = chave;
    naTela.current = chave;
    return () => {
      naTela.current = null;
    };
  }, [chave, nascida, envio]);

  /** Abaixo de 1024 px, começada a conversa, o topo cede o lugar a ela e fica só para o leitor de tela. */
  const semTopo = !telaLarga && (conversa.mensagens.length > 0 || conversa.pendente !== undefined);

  function aoCriar(criada: string) {
    if (naTela.current !== NOVA) return;
    setNascida(criada);
    navegar(caminhoDaConversa(criada), { replace: true });
  }

  function enviar(repetida?: string) {
    if (curriculo.passo?.tipo === 'guardado') envio.fechar();
    void conversa.enviar(aoCriar, repetida);
  }

  return (
    <div className="flex flex-1 flex-col gap-4 sm:gap-7">
      {/* Escondido por classe, não trocado: o h1 continua o mesmo, com o foco que tiver. */}
      <div className={semTopo ? 'sr-only' : undefined}>
        <TituloDeSecao
          sobretitulo="Mentoria com IA"
          titulo="Oráculo de Carreira"
          descricao="Descubra quanto o mercado paga, conheça seus direitos e chegue mais preparada à sua próxima conversa."
        />
      </div>
      <div className="flex flex-1 flex-col gap-5 lg:flex-row lg:items-start">
        <CartaoDaConversa
          id={id}
          conversa={conversa}
          aoEnviar={enviar}
          curriculo={curriculo}
          vincular={() => conversa.ligarCurriculo(aoCriar)}
          chaveDoHistorico={chave === nascida ? NOVA : chave}
          comPainel={!telaLarga}
        />
        {telaLarga && <ColunaDasConversas atual={id} />}
      </div>
    </div>
  );
}
