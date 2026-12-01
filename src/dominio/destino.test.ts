import { describe, expect, it } from 'vitest';
import { destinoInterno } from './destino';

describe('destinoInterno', () => {
  it.each(['/oraculo', '/oraculo/abc', '/rede?aba=1#topo'])('aceita a rota interna %s', (caminho) => {
    expect(destinoInterno(caminho)).toBe(caminho);
  });

  it.each(['//outro.site', '/\\outro.site', '/\t/outro.site', 'https://outro.site', 'oraculo', '', undefined, 42])(
    'ignora %j',
    (caminho) => {
      expect(destinoInterno(caminho)).toBeNull();
    },
  );
});
