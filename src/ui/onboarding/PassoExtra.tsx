import { useState } from 'react';
import type { useDadosDeImpacto } from '../../aplicacao/perfil/useDadosDeImpacto';
import { deOutraSessao } from '../../aplicacao/oraculo/naContaDaTela';
import { useEnvioUnico } from '../../aplicacao/useEnvioUnico';
import { CORES_OU_RACAS, FAIXAS_DE_IDADE, GENEROS } from '../../dominio/perfil';
import { Aviso } from '../componentes/Aviso';
import { BarraDaFlecha } from '../componentes/BarraDaFlecha';
import { Botao } from '../componentes/Botao';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { Opcoes } from '../componentes/Opcoes';

const TEXTO_MUDOU = 'O texto da autorização mudou. Leia de novo para compartilhar.';
const FALTA = 'Para compartilhar, responda ao menos uma e marque a autorização.';

interface PropsDoExtra {
  impacto: ReturnType<typeof useDadosDeImpacto>;
  aoSeguir: () => void;
  /** Em vez de "Pular esta parte", quando veio de Minha conta. */
  rotuloDePular?: string;
}

/** Faixa de idade, cor ou raça e gênero, opcionais e com autorização própria. Nunca vão para o perfil. */
export function PassoExtra({ impacto, aoSeguir, rotuloDePular = 'Pular esta parte' }: PropsDoExtra) {
  const { estado, rascunho, autorizou, podeCompartilhar, mudar, autorizar, compartilhar, recarregar } = impacto;
  const { enviando, enviar } = useEnvioUnico();
  const [aviso, setAviso] = useState<string | null>(null);

  const enviarRespostas = () =>
    enviar(async () => {
      setAviso(null);
      try {
        if ((await compartilhar()) === 'texto-mudou') setAviso(TEXTO_MUDOU);
        else aoSeguir();
      } catch (erro) {
        if (!deOutraSessao(erro)) setAviso('Não foi possível compartilhar agora. Tente de novo.');
      }
    });

  return (
    <section className="flex flex-col gap-6">
      <BarraDaFlecha atual={7} total={6} acertou />
      <div className="grid animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
        <div className="flex min-w-0 flex-col gap-4">
          <p className="text-sm font-bold tracking-widest text-acao-texto uppercase">Extra · opcional</p>
          <h1
            tabIndex={-1}
            className="font-titulo text-3xl leading-tight font-normal break-words text-titulo-marca outline-none sm:text-4xl lg:text-5xl"
          >
            Quer ajudar a medir a desigualdade em STEM?
          </h1>
          <p className="max-w-prose text-texto-suave">
            Estas respostas servem só para contarmos, de forma agregada, quem a Artemis está alcançando. Elas não mudam
            nada do que você vê.
          </p>
          <ul className="flex flex-col gap-2 text-texto">
            <li>Ficam separadas do seu perfil profissional.</li>
            <li>Nunca vão para a IA nem entram em recomendações.</li>
            <li>Você apaga quando quiser, em Minha conta.</li>
          </ul>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          {estado.carga === 'carregando' && <p className="text-texto-suave">Carregando…</p>}
          {estado.carga === 'falha' && (
            <FalhaDeConexao mensagem="Não foi possível abrir esta parte agora." aoTentar={() => void recarregar()} />
          )}
          {estado.carga === 'pronta' && (
            <>
              <Opcoes
                legenda="Faixa de idade"
                opcoes={FAIXAS_DE_IDADE}
                selecionadas={rascunho.faixaIdade ? [rascunho.faixaIdade] : []}
                multipla={false}
                nome="faixa-idade"
                formato="pilulas"
                aoMudar={([codigo]) => mudar({ faixaIdade: codigo ?? null })}
              />
              <Opcoes
                legenda="Cor ou raça (categorias do IBGE)"
                opcoes={CORES_OU_RACAS}
                selecionadas={rascunho.corRaca ? [rascunho.corRaca] : []}
                multipla={false}
                nome="cor-raca"
                formato="pilulas"
                aoMudar={([codigo]) => mudar({ corRaca: codigo ?? null })}
              />
              <Opcoes
                legenda="Identidade de gênero"
                opcoes={GENEROS}
                selecionadas={rascunho.genero ? [rascunho.genero] : []}
                multipla={false}
                nome="genero"
                formato="pilulas"
                aoMudar={([codigo]) => mudar({ genero: codigo ?? null })}
              />
              <label className="flex min-h-11 items-start gap-3 rounded-campo bg-superficie-suave p-4">
                <input
                  type="checkbox"
                  checked={autorizou}
                  onChange={(evento) => autorizar(evento.target.checked)}
                  className="mt-1 size-4.5 shrink-0 accent-acao"
                />
                <span>{estado.guardado.consentimento.texto}</span>
              </label>
            </>
          )}
          {aviso && <Aviso variante="erro">{aviso}</Aviso>}
        </div>
      </div>
      <div className="rodape-do-onboarding -mx-4 flex flex-col gap-2 bg-fundo px-4 pt-3 lg:mx-0 lg:px-0">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
          <Botao variante="suave" onClick={aoSeguir}>
            {rotuloDePular}
          </Botao>
          <Botao
            onClick={enviarRespostas}
            carregando={enviando}
            disabled={!podeCompartilhar}
            aria-describedby={podeCompartilhar ? undefined : 'falta-aceite'}
          >
            Compartilhar e continuar
          </Botao>
        </div>
        {!podeCompartilhar && (
          <p id="falta-aceite" className="text-base text-texto-suave lg:text-right">
            {FALTA}
          </p>
        )}
      </div>
    </section>
  );
}
