import type { PortaDoTema } from '../aplicacao/tema/PortaDoTema';
import { CHAVE_DO_TEMA, COR_DA_BARRA, lerPreferencia, type Tema } from '../dominio/tema';

const CONSULTA_DO_ESCURO = '(prefers-color-scheme: dark)';
const FAVICON: Readonly<Record<Tema, string>> = { claro: '/marca/favicon.png', escuro: '/marca/favicon-escuro.png' };

/**
 * A preferência no localStorage e o tema no <html>. Faz o mesmo que public/tema.js, que aplica o tema antes da primeira
 * pintura; daqui em diante, quem aplica é este adaptador. Armazenamento bloqueado (modo privado, política do navegador)
 * não quebra nada: a leitura cai em Automático e a gravação é ignorada.
 */
export function criarTemaNoNavegador(janela: Window = window): PortaDoTema {
  const documento = janela.document;
  const consulta = () => (typeof janela.matchMedia === 'function' ? janela.matchMedia(CONSULTA_DO_ESCURO) : undefined);

  return {
    ler() {
      try {
        return lerPreferencia(janela.localStorage.getItem(CHAVE_DO_TEMA));
      } catch {
        return 'automatico';
      }
    },
    gravar(preferencia) {
      try {
        janela.localStorage.setItem(CHAVE_DO_TEMA, preferencia);
      } catch {
        // Sem armazenamento, a escolha vale até fechar a página.
      }
    },
    sistemaEscuro: () => consulta()?.matches ?? false,
    observarSistema(aoMudar) {
      const lista = consulta();
      if (!lista) return () => {};
      const ouvinte = (evento: { matches: boolean }) => aoMudar(evento.matches);
      lista.addEventListener('change', ouvinte);
      return () => lista.removeEventListener('change', ouvinte);
    },
    observarOutraAba(aoMudar) {
      const ouvinte = (evento: StorageEvent) => {
        if (evento.key === CHAVE_DO_TEMA) aoMudar(lerPreferencia(evento.newValue));
      };
      janela.addEventListener('storage', ouvinte);
      return () => janela.removeEventListener('storage', ouvinte);
    },
    aplicar(tema) {
      documento.documentElement.dataset.tema = tema;
      documento.querySelector('meta[name="theme-color"]')?.setAttribute('content', COR_DA_BARRA[tema]);
      documento.querySelector('link[rel="icon"]')?.setAttribute('href', FAVICON[tema]);
    },
  };
}
