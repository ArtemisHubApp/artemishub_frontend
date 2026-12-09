import type { FormEvent, Ref } from 'react';
import { Aviso } from '../componentes/Aviso';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { CampoDeSenha } from '../componentes/CampoDeSenha';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { ENVIO_EM_ANDAMENTO } from '../formularios/mensagens';
import { SessaoNaoConfirmada } from '../formularios/SessaoNaoConfirmada';
import { TITULO_DE_ENTRAR } from './textos';
import { CAMINHO_DA_PRIVACIDADE, CAMINHO_DE_CRIAR_CONTA } from '../navegacao/caminhos';

interface PropsDoFormularioDeEntrar {
  descricao: string;
  /** Tamanho do título no protótipo: 44 px no computador, 38 px no celular. */
  tamanhoDoTitulo: string;
  /** No computador o Aviso de Privacidade vai no pé da coluna (`EstruturaComPainel`), não aqui. */
  comRodape: boolean;
  /** O que aconteceu antes de ela chegar aqui (sessão terminou, conta criada, cadastro por ver). */
  noticia: string | undefined;
  enviando: boolean;
  /** Com o envio feito aqui, o botão carregando já diz; o texto é para quem chegou com um pendente. */
  enviouDaqui: boolean;
  erro: { mensagem: string } | undefined;
  avisoRef: Ref<HTMLParagraphElement>;
  email: string;
  senha: string;
  aoMudarEmail: (email: string) => void;
  aoMudarSenha: (senha: string) => void;
  aoEnviar: (evento: FormEvent) => void;
}

/** O formulário de Entrar e o que vai em volta dele. A lógica da sessão fica em `Entrar`. */
export function FormularioDeEntrar(props: PropsDoFormularioDeEntrar) {
  const { descricao, tamanhoDoTitulo, comRodape, noticia, enviando, enviouDaqui, erro, avisoRef, email, senha } = props;
  return (
    <div className="flex w-full flex-col gap-6">
      <TituloDeSecao titulo={TITULO_DE_ENTRAR} descricao={descricao} tamanho={tamanhoDoTitulo} />
      <AvisoAnunciado texto={noticia} />
      <AvisoAnunciado texto={enviando && !enviouDaqui ? ENVIO_EM_ANDAMENTO : undefined} />
      <SessaoNaoConfirmada />
      <form noValidate onSubmit={props.aoEnviar} className="flex w-full flex-col gap-5">
        <Campo
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => props.aoMudarEmail(e.target.value)}
        />
        <CampoDeSenha
          rotulo="Senha"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => props.aoMudarSenha(e.target.value)}
        />
        {erro && (
          <Aviso variante="erro" ref={avisoRef}>
            {erro.mensagem}
          </Aviso>
        )}
        <Botao type="submit" carregando={enviando}>
          Entrar
        </Botao>
      </form>
      <p className="flex flex-wrap items-center gap-x-1.5">
        Primeira vez por aqui? <LinkDeTexto para={CAMINHO_DE_CRIAR_CONTA}>Criar conta</LinkDeTexto>
      </p>
      {comRodape && <RodapeDePrivacidade />}
    </div>
  );
}

export function RodapeDePrivacidade() {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-texto-suave">
      Ao entrar, você segue o <LinkDeTexto para={CAMINHO_DA_PRIVACIDADE}>Aviso de Privacidade</LinkDeTexto>.
    </p>
  );
}
