import { ROTULOS_DO_RESUMO, rotuloDe, type Perfil } from '../../dominio/perfil';
import { Botao } from '../componentes/Botao';

interface PropsDoResumo {
  nome: string;
  perfil: Perfil;
  /** null enquanto não se sabe (leitura falhou ou em curso): a linha não aparece. */
  impactoCompartilhado: boolean | null;
  carregando: boolean;
  aoAlterar: (passo: number) => void;
  aoConcluir: () => void;
}

export function Resumo({ nome, perfil, impactoCompartilhado, carregando, aoAlterar, aoConcluir }: PropsDoResumo) {
  const linhas = [1, 2, 3, 4, 5, 6].map((numero) => ({
    numero,
    rotulo: ROTULOS_DO_RESUMO[numero] ?? '',
    valor: rotuloDe(perfil, numero),
  }));
  if (impactoCompartilhado !== null) {
    linhas.push({
      numero: 7,
      rotulo: 'Estatísticas de impacto',
      valor: impactoCompartilhado ? 'Compartilhadas' : 'Não compartilhadas',
    });
  }
  return (
    <section className="grid animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both] gap-10 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:py-12">
      <div className="flex min-w-0 flex-col gap-6">
        <p className="text-sm font-bold tracking-widest text-acao-texto uppercase">Tudo pronto</p>
        <h1
          tabIndex={-1}
          className="font-titulo text-5xl leading-none font-normal break-words text-titulo outline-none lg:text-7xl"
        >
          Seu ponto de partida, {nome}.
        </h1>
        <p className="max-w-prose text-lg leading-relaxed">
          A Artemis usa estas respostas para escolher o que te mostrar primeiro e para não perguntar tudo de novo no
          Oráculo.
        </p>
        <div>
          <Botao onClick={aoConcluir} carregando={carregando}>
            Ir para Meus Alvos
          </Botao>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <dl className="divide-y divide-borda rounded-cartao border border-borda bg-superficie px-5">
          {linhas.map((linha) => (
            <div key={linha.numero} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <dt className="text-base text-texto-suave">{linha.rotulo}</dt>
                <dd className={`break-words ${linha.valor ? 'font-bold text-texto' : 'text-texto-suave'}`}>
                  {linha.valor ?? 'Você pulou'}
                </dd>
              </div>
              <button
                type="button"
                onClick={() => aoAlterar(linha.numero)}
                aria-label={`Alterar ${linha.rotulo.toLowerCase()}`}
                className="min-h-11 shrink-0 px-2 font-bold text-acao-texto"
              >
                Alterar
              </button>
            </div>
          ))}
        </dl>
        <p className="text-base text-texto-suave">Você vê, corrige ou apaga tudo isso em Minha conta.</p>
      </div>
    </section>
  );
}
