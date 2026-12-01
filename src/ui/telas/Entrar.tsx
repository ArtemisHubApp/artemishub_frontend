import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { CampoDeSenha } from '../componentes/CampoDeSenha';
import { Cartao } from '../componentes/Cartao';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { useCadastro } from '../formularios/Cadastro';
import { useLogin } from '../formularios/Login';
import { ENVIO_EM_ANDAMENTO } from '../formularios/mensagens';
import { SessaoNaoConfirmada } from '../formularios/SessaoNaoConfirmada';
import { CAMINHO_DE_CRIAR_CONTA } from '../navegacao/caminhos';

/** O que aconteceu antes de ela chegar aqui, ou enquanto estava aqui. */
function useNoticia(): string | undefined {
  const { expirou } = useSessao();
  const { criada, porVer } = useCadastro();
  if (criada) return 'Conta criada. Entre para continuar.';
  if (porVer) return 'Sua conta não foi criada. Abra Criar conta para ver o motivo.';
  return expirou ? 'Sua sessão terminou. Entre de novo.' : undefined;
}

export function Entrar() {
  const { enviando } = useSessao();
  const noticia = useNoticia();
  const { erro, entrar } = useLogin();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const aviso = useRef<HTMLParagraphElement>(null);
  /** Com o envio feito aqui, o botão carregando já diz; o texto é para quem chegou com um pendente. */
  const [enviouDaqui, setEnviouDaqui] = useState(false);

  useEffect(() => aviso.current?.focus(), [erro]);

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    setEnviouDaqui(true);
    void entrar(email, senha);
  }

  return (
    <Cartao>
      <TituloDeSecao titulo="Mire mais alto na sua carreira" descricao="Entre para conversar com a Artemis." />
      <AvisoAnunciado texto={noticia} />
      <AvisoAnunciado texto={enviando && !enviouDaqui ? ENVIO_EM_ANDAMENTO : undefined} />
      <SessaoNaoConfirmada />
      <form noValidate onSubmit={aoEnviar} className="flex w-full flex-col gap-5">
        <Campo rotulo="E-mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <CampoDeSenha rotulo="Senha" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        {erro && (
          <Aviso variante="erro" ref={aviso}>
            {erro.mensagem}
          </Aviso>
        )}
        <Botao type="submit" carregando={enviando}>
          Entrar
        </Botao>
      </form>
      <p className="flex flex-wrap items-center gap-x-1.5">
        Ainda não tem conta? <LinkDeTexto para={CAMINHO_DE_CRIAR_CONTA}>Criar conta</LinkDeTexto>
      </p>
    </Cartao>
  );
}
