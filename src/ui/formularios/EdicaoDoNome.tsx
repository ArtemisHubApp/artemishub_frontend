import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ContaTrocada, NomeNaoConfirmado } from '../../aplicacao/erros';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { normalizarNome } from '../../dominio/cadastro';
import type { Usuaria } from '../../dominio/usuaria';
import { Aviso } from '../componentes/Aviso';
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

interface PropsDaEdicao {
  usuaria: Usuaria;
  salvando: boolean;
  /** `salvo` quando o nome novo foi gravado; sem ele, só fechou. */
  aoFechar: (salvo?: boolean) => void;
}

/** Troca do nome, com as regras do cadastro. Cancelar e Esc descartam sem pedido. */
export function EdicaoDoNome({ usuaria, salvando, aoFechar }: PropsDaEdicao) {
  const { renomear } = useSessao();
  /** null enquanto ela não digita: o campo acompanha o nome da conta. */
  const [digitado, setDigitado] = useState<string | null>(null);
  const nome = digitado ?? usuaria.nome;
  // Objetos novos a cada recusa, para o foco voltar mesmo com o mesmo texto.
  const [erro, setErro] = useState<{ mensagem: string }>();
  const [falha, setFalha] = useState<{ mensagem: string }>();
  const formulario = useRef<HTMLFormElement>(null);
  const aviso = useRef<HTMLParagraphElement>(null);

  // Ao abrir (sem erro) e a cada nome recusado, o foco vai para o campo.
  useEffect(() => {
    const campo = formulario.current?.elements.namedItem('nome');
    if (campo instanceof HTMLInputElement) campo.focus();
  }, [erro]);

  useEffect(() => aviso.current?.focus(), [falha]);

  async function salvar() {
    setFalha(undefined);
    const problema = erroNoNome(nome);
    if (problema) return setErro({ mensagem: problema });
    if (normalizarNome(nome) === usuaria.nome) return aoFechar();
    try {
      await renomear(usuaria.id, nome);
      aoFechar(true);
    } catch (recebido) {
      // A conta mudou: quem avisa é a moldura, já com os dados da conta de agora.
      if (recebido instanceof ContaTrocada) return;
      const recusado = errosDaApi(recebido).nome;
      if (recusado) setErro({ mensagem: recusado });
      else setFalha({ mensagem: mensagemDeNomeNaoSalvo(recebido) });
    }
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (!salvando) void salvar();
  }

  function aoTeclar(evento: KeyboardEvent) {
    if (evento.key === 'Escape' && !salvando && !evento.nativeEvent.isComposing) aoFechar();
  }

  return (
    <form ref={formulario} noValidate onSubmit={aoEnviar} onKeyDown={aoTeclar} className="flex w-full flex-col items-start gap-4">
      <div className="w-full max-w-md">
        <Campo
          rotulo={ROTULO_DO_NOME}
          dica={DICA_DO_NOME}
          name="nome"
          autoComplete="nickname"
          erro={erro?.mensagem}
          value={nome}
          readOnly={salvando}
          onChange={(evento) => {
            setDigitado(evento.target.value);
            setErro(undefined);
          }}
        />
      </div>
      {falha && (
        <Aviso variante="erro" ref={aviso}>
          {falha.mensagem}
        </Aviso>
      )}
      <div className="flex flex-wrap gap-3">
        <Botao type="submit" carregando={salvando}>
          Salvar nome
        </Botao>
        <Botao variante="contorno" disabled={salvando} onClick={() => aoFechar()}>
          Cancelar
        </Botao>
      </div>
    </form>
  );
}
