import type { PortaDeAtualizacao } from '../aplicacao/atualizacao/PortaDeAtualizacao';

/** Mensagem que o service worker gerado pelo Workbox espera para assumir. */
const ASSUMIR = { type: 'SKIP_WAITING' };

/**
 * Registra o service worker e vigia versão nova. Sem `trabalhadores` (desenvolvimento ou navegador sem
 * suporte), não faz nada. Não escuta a troca de controle: se outra aba atualizar, esta não recarrega
 * sozinha, para não apagar o que ela está digitando.
 */
export function criarAtualizacaoPwa(
  trabalhadores: ServiceWorkerContainer | undefined,
  recarregar: () => void,
): PortaDeAtualizacao {
  const ouvintes = new Set<() => void>();
  let registro: ServiceWorkerRegistration | undefined;
  let haVersaoNova = false;

  function vigiar(novo: ServiceWorker | null): void {
    if (!novo) return;
    const conferir = () => {
      // Sem ninguém no controle é a primeira instalação, não uma versão nova.
      if (novo.state !== 'installed' || !trabalhadores?.controller) return;
      haVersaoNova = true;
      ouvintes.forEach((ouvinte) => ouvinte());
    };
    conferir();
    novo.addEventListener('statechange', conferir);
  }

  trabalhadores?.register('/sw.js').then(
    (novoRegistro) => {
      registro = novoRegistro;
      vigiar(novoRegistro.waiting);
      vigiar(novoRegistro.installing);
      novoRegistro.addEventListener('updatefound', () => vigiar(novoRegistro.installing));
    },
    // Navegador que bloqueia o registro: o app funciona igual, só sem abrir sem rede.
    () => {},
  );

  return {
    aoHaverVersaoNova(ouvinte) {
      ouvintes.add(ouvinte);
      if (haVersaoNova) ouvinte();
      return () => {
        ouvintes.delete(ouvinte);
      };
    },
    atualizar() {
      const esperando = registro?.waiting;
      // Outra aba já ativou a versão nova: basta recarregar.
      if (!esperando) {
        recarregar();
        return;
      }
      esperando.addEventListener('statechange', () => {
        if (esperando.state === 'activated') recarregar();
      });
      esperando.postMessage(ASSUMIR);
    },
  };
}
