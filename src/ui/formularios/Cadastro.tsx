import { createContext, useContext, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { ContaCriadaSemSessao } from '../../aplicacao/erros';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { useEnvioUnico } from '../../aplicacao/useEnvioUnico';
import { useOndeEla } from '../navegacao/useOndeEla';
import { CAMINHO_DA_PRIVACIDADE, CAMINHO_DE_CRIAR_CONTA, CAMINHO_DE_ENTRAR } from '../navegacao/caminhos';
import { conferirCadastro, ERRO_DO_ACEITE, errosDaApi, type CampoRecusavel, type ErrosDoCadastro } from './errosDoCadastro';
import { mensagemDeFalha } from './mensagens';

const VAZIO = { nome: '', email: '', senha: '', aceito: false };
const TELAS_DO_CADASTRO: readonly string[] = [CAMINHO_DE_CRIAR_CONTA, CAMINHO_DA_PRIVACIDADE];
/** A ordem da tela: o foco vai para o primeiro recusado. */
const ORDEM: readonly CampoRecusavel[] = ['nome', 'email', 'senha', 'aceito'];

interface Resultado {
  erros: ErrosDoCadastro;
  /** Objeto novo a cada recusa, para o foco voltar mesmo com o mesmo texto. */
  recusa?: { campo: CampoRecusavel };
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
  const { criarConta, usuaria, enviando: sessaoOcupada } = useSessao();
  const estaEm = useOndeEla();
  const { pathname } = useLocation();
  const { enviando, enviar: umDeCadaVez } = useEnvioUnico();
  const [rascunho, setRascunho] = useState(VAZIO);
  const [resultado, setResultado] = useState(SEM_RESULTADO);
  const [caminhoAnterior, setCaminhoAnterior] = useState(pathname);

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
  } else if (porVer && !noCadastro && rascunho.senha) {
    // Recusa que ela não está vendo: nome e e-mail esperam por ela; a senha não.
    setRascunho({ ...rascunho, senha: '' });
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
    mudar(mudanca: Partial<typeof VAZIO>) {
      setRascunho((atual) => ({ ...atual, ...mudanca }));
      const limpos = Object.fromEntries(Object.keys(mudanca).map((campo) => [campo, undefined]));
      setResultado((atual) => ({ ...atual, erros: { ...atual.erros, ...limpos } }));
    },
    enviar() {
      const { aceito, ...dados } = rascunho;
      if (sessaoOcupada) return;
      void umDeCadaVez(async () => {
        setResultado(SEM_RESULTADO);
        if (recusar({ ...conferirCadastro(dados), ...(!aceito && { aceito: ERRO_DO_ACEITE }) })) return;
        try {
          await criarConta({ ...dados, consentimento: aceito }, () => estaEm(TELAS_DO_CADASTRO));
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
