import { useEffect, useState } from 'react';
import { Aviso } from './Aviso';

/** Tempo para o leitor de tela registrar a região vazia (e o título da tela) antes do texto. */
const ESPERA_EM_MS = 100;

/**
 * Aviso de informação que é anunciado mesmo quando a tela já abre com ele, sem mover o foco: a região
 * viva entra vazia e o texto chega depois.
 */
export function AvisoAnunciado({ texto }: { texto?: string }) {
  const [mostrado, setMostrado] = useState<string>();
  useEffect(() => {
    const espera = setTimeout(() => setMostrado(texto), ESPERA_EM_MS);
    return () => clearTimeout(espera);
  }, [texto]);
  return <Aviso variante="informacao">{texto && mostrado}</Aviso>;
}
