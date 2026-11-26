import { useEffect, useRef, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { CaixaDeAceite } from '../componentes/CaixaDeAceite';
import { Campo } from '../componentes/Campo';
import { Cartao } from '../componentes/Cartao';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { useCadastro } from '../formularios/Cadastro';
import { DICA_DA_SENHA, type CampoDoCadastro } from '../formularios/errosDoCadastro';
import { CAMINHO_DA_PRIVACIDADE, CAMINHO_DE_ENTRAR } from '../navegacao/caminhos';

export function CriarConta() {
  const { rascunho, erros, recusa, falha, criada, enviando, mudar, enviar } = useCadastro();
  const formulario = useRef<HTMLFormElement>(null);
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const campo = recusa && formulario.current?.elements.namedItem(recusa.campo);
    if (campo instanceof HTMLInputElement) campo.focus();
  }, [recusa]);

  useEffect(() => aviso.current?.focus(), [falha]);

  if (criada) return <Navigate to={CAMINHO_DE_ENTRAR} replace />;

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    enviar();
  }

  const ligar = (campo: CampoDoCadastro) => ({
    name: campo,
    erro: erros[campo],
    value: rascunho[campo],
    onChange: (evento: { target: { value: string } }) => mudar({ [campo]: evento.target.value }),
  });

  return (
    <Cartao>
      <TituloDeSecao titulo="Criar conta" />
      <form ref={formulario} noValidate onSubmit={aoEnviar} className="flex w-full flex-col gap-5">
        <Campo rotulo="Como você quer ser chamada?" dica="Só o primeiro nome ou um apelido." autoComplete="nickname" {...ligar('nome')} />
        <Campo rotulo="E-mail" type="email" autoComplete="email" {...ligar('email')} />
        <Campo rotulo="Senha" type="password" autoComplete="new-password" dica={DICA_DA_SENHA} {...ligar('senha')} />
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
    </Cartao>
  );
}
