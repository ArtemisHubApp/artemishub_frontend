import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ContaCriadaSemSessao } from '../../aplicacao/erros';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { useEnvioUnico } from '../../aplicacao/useEnvioUnico';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { CaixaDeAceite } from '../componentes/CaixaDeAceite';
import { Campo } from '../componentes/Campo';
import { Cartao } from '../componentes/Cartao';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { conferirCadastro, DICA_DA_SENHA, errosDaApi, type CampoDoCadastro, type ErrosDoCadastro } from '../formularios/errosDoCadastro';
import { mensagemDeFalha } from '../formularios/mensagens';
import { useRascunhoDoCadastro } from '../formularios/RascunhoDoCadastro';
import { CAMINHO_DA_PRIVACIDADE, CAMINHO_DE_ENTRAR } from '../navegacao/caminhos';

const ORDEM: readonly CampoDoCadastro[] = ['nome', 'email', 'senha'];

export function CriarConta() {
  const { criarConta } = useSessao();
  const navegar = useNavigate();
  const { enviando, enviar } = useEnvioUnico();
  const [rascunho, mudar] = useRascunhoDoCadastro();
  const [erros, setErros] = useState<ErrosDoCadastro>({});
  const [falha, setFalha] = useState<string>();
  const [recusa, setRecusa] = useState<{ campo: CampoDoCadastro }>();
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const campo = recusa && formulario.current?.elements.namedItem(recusa.campo);
    if (campo instanceof HTMLInputElement) campo.focus();
  }, [recusa]);

  /** Mostra os erros e leva o foco ao primeiro campo recusado; diz se havia algum. */
  function recusar(novos: ErrosDoCadastro): boolean {
    setErros(novos);
    const campo = ORDEM.find((nome) => novos[nome]);
    if (campo) setRecusa({ campo });
    return campo !== undefined;
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    const { aceito, ...dados } = rascunho;
    if (!aceito) return;
    void enviar(async () => {
      setFalha(undefined);
      if (recusar(conferirCadastro(dados))) return;
      try {
        await criarConta({ ...dados, consentimento: aceito });
      } catch (erro) {
        if (erro instanceof ContaCriadaSemSessao) navegar(CAMINHO_DE_ENTRAR, { state: { contaCriada: true } });
        else if (!recusar(errosDaApi(erro))) setFalha(mensagemDeFalha(erro));
      }
    });
  }

  const ligar = (campo: CampoDoCadastro) => ({
    name: campo,
    erro: erros[campo],
    value: rascunho[campo],
    onChange: (evento: { target: { value: string } }) => {
      mudar({ [campo]: evento.target.value });
      setErros((atuais) => ({ ...atuais, [campo]: undefined }));
    },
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
        {falha && <Aviso variante="erro">{falha}</Aviso>}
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
