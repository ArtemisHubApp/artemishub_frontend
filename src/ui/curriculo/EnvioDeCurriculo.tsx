import { useEffect, useRef, type ReactNode } from 'react';
import type { Envio, Passo } from '../../aplicacao/curriculo/envio';
import { TIPOS_ACEITOS } from '../../dominio/curriculo';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Mensagem } from '../componentes/Mensagem';
import { PainelDeConferencia } from './PainelDeConferencia';
import { falhaAoGuardar, falhaAoLer, falhaAoLigar, FINALIDADE, LENDO, LIMITES, RECUSAS } from './textos';

interface PropsDoEnvio {
  envio: Envio;
  passo: Passo;
  mensagemDeGuardado: string;
  /** Liga à conversa da tela; ausente em Minha conta. */
  vincular?: () => Promise<void>;
  bloqueado?: boolean;
  /** Fecha o envio e devolve o foco a quem o abriu. */
  aoFechar: () => void;
}

function Botoes({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-3">{children}</div>;
}

/** O envio do currículo, do cartão de escolha até o guardado. */
export function EnvioDeCurriculo({ envio, passo, mensagemDeGuardado, vincular, bloqueado, aoFechar }: PropsDoEnvio) {
  const bloco = useRef<HTMLDivElement>(null);
  const seletor = useRef<HTMLInputElement>(null);

  // Cada passo novo vem à vista; o foco vai junto, a não ser que ela esteja escrevendo.
  useEffect(() => {
    // Na conferência, quem cuida do foco é o painel.
    if (passo.tipo === 'conferir' || document.activeElement instanceof HTMLTextAreaElement) return;
    bloco.current?.focus();
    // O cartão de escolha é lido do começo (limites e finalidade antes dos botões).
    bloco.current?.scrollIntoView?.({ block: passo.tipo === 'escolher' ? 'start' : 'nearest' });
  }, [passo.tipo]);

  const escolher = (rotulo: string) => (
    <>
      <input
        ref={seletor}
        type="file"
        accept={TIPOS_ACEITOS}
        aria-label="Arquivo do currículo"
        tabIndex={-1}
        className="sr-only"
        onChange={(evento) => {
          const [arquivo] = evento.target.files ?? [];
          // Limpo, para o mesmo arquivo poder ser escolhido outra vez.
          evento.target.value = '';
          if (arquivo) void envio.escolher(arquivo);
        }}
      />
      <Botao onClick={() => seletor.current?.click()}>{rotulo}</Botao>
    </>
  );
  const cancelar = (rotulo = 'Cancelar') => (
    <Botao variante="contorno" onClick={aoFechar}>
      {rotulo}
    </Botao>
  );

  function conteudo() {
    switch (passo.tipo) {
      case 'escolher':
        return (
          <>
            <h3 className="text-lg font-bold">Enviar currículo</h3>
            <p className="text-sm">{LIMITES}</p>
            <p className="text-sm text-texto-suave">{FINALIDADE}</p>
            {passo.erro && <Aviso variante="erro">{RECUSAS[passo.erro]}</Aviso>}
            <Botoes>
              {escolher('Escolher arquivo')}
              {cancelar()}
            </Botoes>
          </>
        );
      case 'lendo':
        return (
          <>
            <Mensagem autora="usuaria" texto={passo.arquivo.name} />
            <Aviso variante="informacao">{LENDO}</Aviso>
            <Botoes>{cancelar('Cancelar leitura')}</Botoes>
          </>
        );
      case 'falhaAoLer':
        return (
          <>
            <Aviso variante="erro">{falhaAoLer(passo.erro)}</Aviso>
            <Botoes>
              <Botao onClick={envio.tentarLer}>Tentar de novo</Botao>
              <Botao variante="contorno" onClick={envio.abrir}>
                Escolher outro
              </Botao>
              {cancelar()}
            </Botoes>
          </>
        );
      case 'ligar': {
        const falha = passo.ligando ? undefined : falhaAoLigar(passo.erro);
        if (!falha) return <Aviso variante="informacao">Ligando o currículo a esta conversa…</Aviso>;
        return (
          <>
            <Aviso variante="erro">{falha.mensagem}</Aviso>
            <Botoes>
              {falha.tentar && vincular && <Botao onClick={() => void envio.ligar(vincular)}>Tentar ligar de novo</Botao>}
              {cancelar('Fechar')}
            </Botoes>
          </>
        );
      }
      case 'guardado':
        return <Aviso variante="informacao">{mensagemDeGuardado}</Aviso>;
      case 'conferir':
        return (
          <PainelDeConferencia
            leitura={passo.leitura}
            guardando={passo.guardando}
            bloqueado={bloqueado}
            falha={passo.falha === undefined ? undefined : falhaAoGuardar(passo.falha)}
            aoGuardar={(curriculo) => void envio.guardar(curriculo, vincular)}
            aoDescartar={aoFechar}
          />
        );
    }
  }

  return (
    // scroll-mb: no chat, o bloco não fica atrás do campo de pergunta fixo.
    <div ref={bloco} tabIndex={-1} className="flex w-full scroll-mb-72 flex-col items-start gap-3 outline-none">
      {conteudo()}
    </div>
  );
}
