import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { Botao } from '../componentes/Botao';
import { CaixaDeAceite } from '../componentes/CaixaDeAceite';
import { Campo } from '../componentes/Campo';
import { CampoDeSenha } from '../componentes/CampoDeSenha';
import { Cartao } from '../componentes/Cartao';
import { EstruturaComPainel } from '../componentes/EstruturaComPainel';
import { EstruturaPublica } from '../componentes/EstruturaPublica';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { PainelDeDestaques } from '../entrada/PainelDeDestaques';
import { useFocoNaTrocaDeMoldura } from '../entrada/useFocoNaTrocaDeMoldura';
import { useCadastro } from '../formularios/Cadastro';
import { DICA_DA_SENHA, DICA_DO_NOME, ROTULO_DO_NOME, type CampoDoCadastro } from '../formularios/errosDoCadastro';
import { ENVIO_EM_ANDAMENTO } from '../formularios/mensagens';
import { SessaoNaoConfirmada } from '../formularios/SessaoNaoConfirmada';
import { CAMINHO_DA_PRIVACIDADE, CAMINHO_DE_ENTRAR } from '../navegacao/caminhos';
import { useTelaLarga } from '../navegacao/useTelaLarga';

/**
 * No computador, a moldura de Entrar com o painel de destaques (o formulário sem cartão); no celular, o cartão de
 * sempre. Quem escolhe é a largura, em JS, e a rota fica fora do layout `TelasPublicas` (senão haveria dois `main`).
 */
export function CriarConta() {
  const { enviando } = useSessao();
  const telaLarga = useTelaLarga();
  const { raiz, aoFocar, aoDesfocar } = useFocoNaTrocaDeMoldura(telaLarga);
  const { rascunho, erros, recusa, falha, criada, mudar, enviar } = useCadastro();
  const formulario = useRef<HTMLFormElement>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  /** Com o envio feito aqui, o botão carregando já diz; o texto é para quem chegou com um pendente. */
  const [enviouDaqui, setEnviouDaqui] = useState(false);

  useEffect(() => {
    const campo = recusa && formulario.current?.elements.namedItem(recusa.campo);
    if (campo instanceof HTMLInputElement) campo.focus();
  }, [recusa]);

  useEffect(() => aviso.current?.focus(), [falha]);

  if (criada) return <Navigate to={CAMINHO_DE_ENTRAR} replace />;

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    setEnviouDaqui(true);
    enviar();
  }

  const ligar = (campo: CampoDoCadastro) => ({
    name: campo,
    erro: erros[campo],
    value: rascunho[campo],
    onChange: (evento: { target: { value: string } }) => mudar({ [campo]: evento.target.value }),
  });

  // `contents`: o invólucro só escuta o foco, não entra no layout.
  const conteudo = (
    <div ref={raiz} onFocus={aoFocar} onBlur={aoDesfocar} className="contents">
      <TituloDeSecao titulo="Criar conta" tamanho={telaLarga ? 'text-[2.75rem] leading-[1.05]' : undefined} />
      <AvisoAnunciado texto={enviando && !enviouDaqui ? ENVIO_EM_ANDAMENTO : undefined} />
      <SessaoNaoConfirmada />
      <form ref={formulario} noValidate onSubmit={aoEnviar} className="flex w-full flex-col gap-5">
        <Campo rotulo={ROTULO_DO_NOME} dica={DICA_DO_NOME} autoComplete="nickname" {...ligar('nome')} />
        <Campo rotulo="E-mail" type="email" autoComplete="email" {...ligar('email')} />
        <CampoDeSenha rotulo="Senha" autoComplete="new-password" dica={DICA_DA_SENHA} {...ligar('senha')} />
        <CaixaDeAceite
          texto="Li e concordo com o"
          documento="Aviso de Privacidade"
          para={CAMINHO_DA_PRIVACIDADE}
          marcada={rascunho.aceito}
          aoMudar={(aceito) => mudar({ aceito })}
        />
        {falha && (
          <Aviso variante="erro" ref={aviso}>
            {falha.mensagem}
          </Aviso>
        )}
        <Botao type="submit" carregando={enviando} disabled={!rascunho.aceito}>
          Criar conta
        </Botao>
      </form>
      <p className="flex flex-wrap items-center gap-x-1.5">
        Já tem conta? <LinkDeTexto para={CAMINHO_DE_ENTRAR}>Entrar</LinkDeTexto>
      </p>
    </div>
  );

  if (telaLarga) {
    return (
      <EstruturaComPainel painel={<PainelDeDestaques compacto={false} />}>
        <div className="flex flex-col gap-5">{conteudo}</div>
      </EstruturaComPainel>
    );
  }
  return (
    <EstruturaPublica>
      <Cartao>{conteudo}</Cartao>
    </EstruturaPublica>
  );
}
