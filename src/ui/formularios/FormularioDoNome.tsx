import { useEffect, useRef, useState, type FormEvent } from 'react';
import { NomeNaoConfirmado } from '../../aplicacao/erros';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { normalizarNome } from '../../dominio/cadastro';
import type { Usuaria } from '../../dominio/usuaria';
import { Aviso } from '../componentes/Aviso';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { DICA_DO_NOME, erroNoNome, errosDaApi, ROTULO_DO_NOME } from './errosDoCadastro';
import { mensagemDeFalha } from './mensagens';

function mensagemDeNomeNaoSalvo(erro: unknown): string {
  if (erro instanceof NomeNaoConfirmado) {
    return 'Não deu para confirmar se o nome foi salvo. Confira sua conexão e tente de novo.';
  }
  return `Seu nome não foi salvo. ${mensagemDeFalha(erro)}`;
}

/** Troca do nome em Minha conta, com as regras do cadastro. */
export function FormularioDoNome({ usuaria }: { usuaria: Usuaria }) {
  const { renomear, salvandoNome } = useSessao();
  const [nome, setNome] = useState(usuaria.nome);
  // Objetos novos a cada recusa, para o foco voltar mesmo com o mesmo texto.
  const [erro, setErro] = useState<{ mensagem: string }>();
  const [falha, setFalha] = useState<{ mensagem: string }>();
  const [noticia, setNoticia] = useState<string>();
  const formulario = useRef<HTMLFormElement>(null);
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const campo = erro && formulario.current?.elements.namedItem('nome');
    if (campo instanceof HTMLInputElement) campo.focus();
  }, [erro]);

  useEffect(() => aviso.current?.focus(), [falha]);

  async function salvar() {
    setErro(undefined);
    setFalha(undefined);
    setNoticia(undefined);
    const problema = erroNoNome(nome);
    if (problema) return setErro({ mensagem: problema });
    if (normalizarNome(nome) === usuaria.nome) {
      setNome(usuaria.nome);
      return setNoticia('Nada mudou no nome.');
    }
    try {
      setNome(await renomear(usuaria.id, nome));
      setNoticia('Nome salvo.');
    } catch (recebido) {
      const recusado = errosDaApi(recebido).nome;
      if (recusado) setErro({ mensagem: recusado });
      else setFalha({ mensagem: mensagemDeNomeNaoSalvo(recebido) });
    }
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (!salvandoNome) void salvar();
  }

  return (
    <form ref={formulario} noValidate onSubmit={aoEnviar} className="flex w-full flex-col items-start gap-4">
      <div className="w-full">
        <Campo
          rotulo={ROTULO_DO_NOME}
          dica={DICA_DO_NOME}
          name="nome"
          autoComplete="nickname"
          erro={erro?.mensagem}
          value={nome}
          readOnly={salvandoNome}
          onChange={(evento) => {
            setNome(evento.target.value);
            setErro(undefined);
            setNoticia(undefined);
          }}
        />
      </div>
      {falha && (
        <Aviso variante="erro" ref={aviso}>
          {falha.mensagem}
        </Aviso>
      )}
      <AvisoAnunciado texto={noticia} />
      <Botao type="submit" carregando={salvandoNome}>
        Salvar nome
      </Botao>
    </form>
  );
}
