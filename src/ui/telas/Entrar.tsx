import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { BotaoDeIcone } from '../componentes/BotaoDeIcone';
import { EstruturaComPainel } from '../componentes/EstruturaComPainel';
import { Marca } from '../componentes/Marca';
import { BoasVindas } from '../entrada/BoasVindas';
import { FormularioDeEntrar, RodapeDePrivacidade } from '../entrada/FormularioDeEntrar';
import { PainelDeDestaques } from '../entrada/PainelDeDestaques';
import { FRASE_DE_ENTRAR } from '../entrada/textos';
import { useFocoNaTrocaDeMoldura } from '../entrada/useFocoNaTrocaDeMoldura';
import { useCadastro } from '../formularios/Cadastro';
import { useLogin } from '../formularios/Login';
import { focarTela } from '../navegacao/useTrocaDeTela';
import { useTelaLarga } from '../navegacao/useTelaLarga';

/** O que aconteceu antes de ela chegar aqui, ou enquanto estava aqui. */
function useNoticia(): string | undefined {
  const { expirou } = useSessao();
  const { criada, porVer } = useCadastro();
  if (criada) return 'Conta criada. Entre para continuar.';
  if (porVer) return 'Sua conta não foi criada. Abra Criar conta para ver o motivo.';
  return expirou ? 'Sua sessão terminou. Entre de novo.' : undefined;
}

/**
 * Só no celular. `inicial` são as boas-vindas, a menos que haja o que ela precisa ver no formulário; nesse caso a vista
 * passa a `formulario` e fica (sem isso, o erro que some no começo de um novo envio devolveria a tela às boas-vindas).
 * `boasVindas` é a escolha dela de voltar: a notícia não a puxa de novo até ela tocar em "Já tenho conta". Erro ou
 * dúvida que chega depois disso puxa, porque é a resposta ao envio que ela fez.
 */
type Vista = 'inicial' | 'formulario' | 'boasVindas';

export function Entrar() {
  const { enviando, duvida } = useSessao();
  const telaLarga = useTelaLarga();
  const noticia = useNoticia();
  const { erro, entrar } = useLogin();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const aviso = useRef<HTMLParagraphElement>(null);
  /** Com o envio feito aqui, o botão carregando já diz; o texto é para quem chegou com um pendente. */
  const [enviouDaqui, setEnviouDaqui] = useState(false);
  const [vista, setVista] = useState<Vista>('inicial');
  const botaoDeEntrar = useRef<HTMLButtonElement>(null);
  /** O que focar depois da próxima troca de vista (não no primeiro render). */
  const focoDaTroca = useRef<'titulo' | 'botao' | null>(null);
  /** Campo preenchido também trava: quem começou a digitar no computador não cai nas boas-vindas se a tela estreitar. */
  const precisaDoFormulario = Boolean(noticia || erro || enviando || duvida || email || senha);
  if (vista === 'inicial' && precisaDoFormulario) setVista('formulario');
  /** Erro novo ou dúvida que aparece com ela nas boas-vindas: o envio dela respondeu, e o formulário volta. */
  const [resposta, setResposta] = useState({ erro, duvida: Boolean(duvida) });
  if (resposta.erro !== erro || resposta.duvida !== Boolean(duvida)) {
    setResposta({ erro, duvida: Boolean(duvida) });
    if (vista === 'boasVindas' && (erro || duvida)) setVista('formulario');
  }
  const { raiz: raizDoFormulario, aoFocar, aoDesfocar } = useFocoNaTrocaDeMoldura(telaLarga);

  useEffect(() => aviso.current?.focus(), [erro]);

  useEffect(() => {
    if (focoDaTroca.current === 'titulo') focarTela();
    if (focoDaTroca.current === 'botao') botaoDeEntrar.current?.focus();
    focoDaTroca.current = null;
  }, [vista]);

  function mostrar(proxima: Vista, foco: 'titulo' | 'botao') {
    focoDaTroca.current = foco;
    setVista(proxima);
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    setEnviouDaqui(true);
    void entrar(email, senha);
  }

  // `contents`: o invólucro só escuta o foco, não entra no layout.
  const formulario = (
    <div ref={raizDoFormulario} onFocus={aoFocar} onBlur={aoDesfocar} className="contents">
      <FormularioDeEntrar
        descricao={FRASE_DE_ENTRAR}
        tamanhoDoTitulo={telaLarga ? 'text-[2.75rem] leading-[1.05]' : 'text-[2.375rem] leading-[1.05]'}
        noticia={noticia}
        enviando={enviando}
        enviouDaqui={enviouDaqui}
        erro={erro}
        avisoRef={aviso}
        email={email}
        senha={senha}
        aoMudarEmail={setEmail}
        aoMudarSenha={setSenha}
        aoEnviar={aoEnviar}
      />
    </div>
  );

  if (telaLarga) {
    return (
      <EstruturaComPainel painel={<PainelDeDestaques compacto={false} />} rodape={<RodapeDePrivacidade />}>
        {formulario}
      </EstruturaComPainel>
    );
  }
  if (vista === 'formulario') {
    // Quadro 22: a barra com a seta (primeiro no Tab) e a marca no centro; o aviso fica preso no pé da tela.
    return (
      <main
        id="conteudo"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] outline-none"
      >
        <div className="-mx-3 grid grid-cols-[3rem_1fr_3rem] items-center">
          <BotaoDeIcone rotulo="Voltar" icone="voltar" variante="barra" onClick={() => mostrar('boasVindas', 'botao')} />
          <span className="justify-self-center">
            <Marca tamanho="pequena" />
          </span>
        </div>
        <div className="flex-1">{formulario}</div>
        <RodapeDePrivacidade />
      </main>
    );
  }
  return <BoasVindas aoEntrar={() => mostrar('formulario', 'titulo')} botaoRef={botaoDeEntrar} />;
}
