const TRACOS = {
  alvos: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  oraculo: 'M12 2.5c.6 5.4 3.2 8.3 8.5 9.5-5.3 1.2-7.9 4.1-8.5 9.5-.6-5.4-3.2-8.3-8.5-9.5C8.8 10.8 11.4 7.9 12 2.5Z',
  rede: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M19 8v6M22 11h-6',
  academia: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17ZM4 19a3 3 0 0 1 3-3h13M9 7h6',
  mercado: 'M4 20V10M10 20V4M16 20v-7M22 20V7M2 20h22',
  olho: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  olhoCortado: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0M3 3l18 18',
  lapis: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4',
  fechar: 'M6 6l12 12M18 6 6 18',
  baixo: 'M6 9l6 6 6-6',
  seta: 'M3 12h16M13 6l6 6-6 6',
  voltar: 'M21 12H5M11 6l-6 6 6 6',
  aviao: 'm22 2-7 20-4-9-9-4 20-7ZM11 13 22 2',
  clipe: 'M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6L15.5 6.6',
  conversas: 'M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z',
  lixeira: 'M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14M10 11v6M14 11v6',
  coracao: 'M12 20s-7-4.4-9.2-8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5.4C19 15.6 12 20 12 20Z',
  marcador: 'M6 3h12v18l-6-4-6 4Z',
  mais: 'M12 5v14M5 12h14',
  lupa: 'M18 11a7 7 0 1 1-14 0a7 7 0 1 1 14 0M20.5 20.5 16 16',
  imagem: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0',
  externo: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  lua: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z',
  sol: 'M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  filtros: 'M4 7h10M18 7h2M4 17h4M12 17h8M18 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0M12 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
} as const;

export type NomeDoIcone = keyof typeof TRACOS;

export const NOMES_DOS_ICONES = Object.keys(TRACOS) as NomeDoIcone[];

interface PropsDoIcone {
  nome: NomeDoIcone;
  tamanho?: number;
  /** Cheio, para estados ligados (curtida, salva). */
  preenchido?: boolean;
}

/** Ícone decorativo: quem usa dá o nome acessível no texto ao lado. */
export function Icone({ nome, tamanho = 20, preenchido = false }: PropsDoIcone) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={tamanho}
      height={tamanho}
      aria-hidden="true"
      focusable="false"
      fill={preenchido ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={TRACOS[nome]} />
    </svg>
  );
}
