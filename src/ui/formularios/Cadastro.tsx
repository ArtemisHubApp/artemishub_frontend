import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { ContaCriadaSemSessao } from '../../aplicacao/erros';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { useEnvioUnico } from '../../aplicacao/useEnvioUnico';
import { CAMINHO_DA_PRIVACIDADE, CAMINHO_DE_CRIAR_CONTA, CAMINHO_DE_ENTRAR } from '../navegacao/caminhos';
import { conferirCadastro, errosDaApi, type CampoDoCadastro, type ErrosDoCadastro } from './errosDoCadastro';
import { mensagemDeFalha } from './mensagens';

const VAZIO = { nome: '', email: '', senha: '', aceito: false };
const TELAS_DO_CADASTRO: readonly string[] = [CAMINHO_DE_CRIAR_CONTA, CAMINHO_DA_PRIVACIDADE];
const ORDEM: readonly CampoDoCadastro[] = ['nome', 'email', 'senha'];

interface Resultado {
  erros: ErrosDoCadastro;
  /** Objeto novo a cada recusa, para o foco voltar mesmo com o mesmo texto. */
  recusa?: { campo: CampoDoCadastro };
  falha?: { mensagem: string };
  /** A conta existe, mas ela precisa entrar. */
  criada?: boolean;
  /** Ela já esteve em Criar conta depois da recusa. */
  vista?: boolean;
}

const SEM_RESULTADO: Resultado = { erros: {} };

/**
 * O cadastro vive acima da tela: o envio em andamento, o que ela digitou (só em memória; a senha
 * nunca vai para o navegador guardar) e o resultado continuam valendo se ela for ao Aviso ou a Entrar.
 */
function useEstadoDoCadastro() {
  const { criarConta, usuaria } = useSessao();
  const { pathname } = useLocation();
  const { enviando, enviar: umDeCadaVez } = useEnvioUnico();
  const [rascunho, setRascunho] = useState(VAZIO);
  const [resultado, setResultado] = useState(SEM_RESULTADO);
  const [caminhoAnterior, setCaminhoAnterior] = useState(pathname);
  /** Lido quando a API responde, para saber onde ela está nessa hora. */
  const caminho = useRef(pathname);
  useEffect(() => {
    caminho.current = pathname;
  }, [pathname]);

  const recusado = resultado.falha !== undefined || Object.values(resultado.erros).some(Boolean);
  const porVer = recusado && !resultado.vista;
  const noCadastro = TELAS_DO_CADASTRO.includes(pathname);
  const temOQueEsquecer = rascunho !== VAZIO || resultado !== SEM_RESULTADO;

  // Ajustes durante a renderização, para a tela nunca mostrar o que já deveria ter sumido.
  if (pathname !== caminhoAnterior) {
    setCaminhoAnterior(pathname);
    if (caminhoAnterior === CAMINHO_DE_ENTRAR && resultado.criada) setResultado(SEM_RESULTADO);
  }
  if (usuaria && temOQueEsquecer) {
    setRascunho(VAZIO);
    setResultado(SEM_RESULTADO);
  } else if (porVer && pathname === CAMINHO_DE_CRIAR_CONTA) {
    setResultado({ ...resultado, vista: true });
  } else if (!noCadastro && !enviando && !porVer && !resultado.criada && temOQueEsquecer) {
    setRascunho(VAZIO);
    setResultado(SEM_RESULTADO);
  }

  /** Guarda os campos recusados e qual recebe o foco; diz se havia algum. */
  function recusar(erros: ErrosDoCadastro): boolean {
    const campo = ORDEM.find((nome) => erros[nome]);
    if (campo) setResultado({ erros, recusa: { campo } });
    return campo !== undefined;
  }

  return {
    rascunho,
    ...resultado,
    porVer,
    enviando,
    mudar(mudanca: Partial<typeof VAZIO>) {
      setRascunho((atual) => ({ ...atual, ...mudanca }));
      const limpos = Object.fromEntries(Object.keys(mudanca).map((campo) => [campo, undefined]));
      setResultado((atual) => ({ ...atual, erros: { ...atual.erros, ...limpos } }));
    },
    enviar() {
      const { aceito, ...dados } = rascunho;
      if (!aceito) return;
      void umDeCadaVez(async () => {
        setResultado(SEM_RESULTADO);
        if (recusar(conferirCadastro(dados))) return;
        try {
          await criarConta({ ...dados, consentimento: aceito }, () => TELAS_DO_CADASTRO.includes(caminho.current));
        } catch (erro) {
          if (erro instanceof ContaCriadaSemSessao) {
            setRascunho(VAZIO);
            setResultado({ erros: {}, criada: true });
          } else if (!recusar(errosDaApi(erro))) {
            setResultado({ erros: {}, falha: { mensagem: mensagemDeFalha(erro) } });
          }
        }
      });
    },
  };
}

const Contexto = createContext<ReturnType<typeof useEstadoDoCadastro> | null>(null);

export function CadastroProvider({ children }: { children: ReactNode }) {
  return <Contexto value={useEstadoDoCadastro()}>{children}</Contexto>;
}

export function useCadastro() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o CadastroProvider em volta da tela');
  return contexto;
}
