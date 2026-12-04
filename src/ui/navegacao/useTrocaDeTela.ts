import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { CAMINHO_DO_ORACULO } from './abas';

/** Não repete o nome: "Rede Artemis" já diz que é o Artemis. */
export function tituloDaPagina(titulo: string): string {
  if (!titulo) return 'Artemis';
  return titulo.includes('Artemis') ? titulo : `${titulo} · Artemis`;
}

/** Foco no título da tela (ou no conteúdo, se não houver), quando o elemento focado some. */
export function focarTela(): void {
  const destino = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main');
  destino?.focus();
}

/** Trocar de conversa não é trocar de tela: o foco fica onde ela o pôs (o campo, a lista). */
const telaDe = (caminho: string) => (caminho.startsWith(`${CAMINHO_DO_ORACULO}/`) ? CAMINHO_DO_ORACULO : caminho);

/**
 * Título da aba do navegador ("<tela> · Artemis") e, ao trocar de tela (não ao abrir o app), foco no
 * h1 do conteúdo, para o leitor de tela anunciar a tela nova.
 */
export function useTrocaDeTela(titulo: string | null): void {
  const { pathname } = useLocation();
  const tela = telaDe(pathname);
  const telaAnterior = useRef(tela);

  // null: a própria tela escreve o título (o onboarding muda a cada passo).
  useEffect(() => {
    if (titulo !== null) document.title = tituloDaPagina(titulo);
  }, [titulo]);

  useEffect(() => {
    if (telaAnterior.current === tela) return;
    telaAnterior.current = tela;
    focarTela();
  }, [tela]);
}
