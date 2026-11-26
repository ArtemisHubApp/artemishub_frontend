import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ErroApi } from '../../aplicacao/erros';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { useEnvioUnico } from '../../aplicacao/useEnvioUnico';
import { Aviso } from '../componentes/Aviso';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { Cartao } from '../componentes/Cartao';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { useCadastro } from '../formularios/Cadastro';
import { mensagemDeFalha } from '../formularios/mensagens';
import { CAMINHO_DE_CRIAR_CONTA } from '../navegacao/caminhos';

/** Um erro só, sem dizer se foi o e-mail ou a senha. */
function mensagemDoLogin(erro: unknown): string {
  const recusado = erro instanceof ErroApi && (erro.status === 401 || erro.status === 422);
  return recusado ? 'E-mail ou senha incorretos.' : mensagemDeFalha(erro);
}

/** O que aconteceu antes de ela chegar aqui, ou enquanto estava aqui. */
function useNoticia(): string | undefined {
  const { expirou } = useSessao();
  const { criada, porVer } = useCadastro();
  if (criada) return 'Conta criada. Entre para continuar.';
  if (porVer) return 'Sua conta não foi criada. Abra Criar conta para ver o motivo.';
  return expirou ? 'Sua sessão terminou. Entre de novo.' : undefined;
}

export function Entrar() {
  const { entrar } = useSessao();
  const noticia = useNoticia();
  const { enviando, enviar } = useEnvioUnico();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  // Objeto novo a cada recusa, para o aviso receber o foco mesmo com o mesmo texto.
  const [erro, setErro] = useState<{ mensagem: string }>();
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => aviso.current?.focus(), [erro]);

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    void enviar(async () => {
      setErro(undefined);
      try {
        await entrar(email, senha);
      } catch (falha) {
        setErro({ mensagem: mensagemDoLogin(falha) });
      }
    });
  }

  return (
    <Cartao>
      <TituloDeSecao titulo="Mire mais alto na sua carreira" descricao="Entre para conversar com a Artemis." />
      <AvisoAnunciado texto={noticia} />
      <form noValidate onSubmit={aoEnviar} className="flex w-full flex-col gap-5">
        <Campo rotulo="E-mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Campo rotulo="Senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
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
