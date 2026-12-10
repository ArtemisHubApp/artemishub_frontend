import { describe, expect, it } from 'vitest';
import { COR_DO_TIPO } from './coresDoTipo';

describe('cor de cada tipo na Academia', () => {
  it('curso, programa, projeto e evento têm cada um o seu token, e nenhum é vermelho', () => {
    expect(COR_DO_TIPO).toMatchObject({
      curso: 'bg-tipo-curso',
      programa: 'bg-tipo-programa',
      projeto: 'bg-tipo-projeto',
      evento: 'bg-tipo-evento',
    });
    expect(Object.values(COR_DO_TIPO).every((classe) => classe.startsWith('bg-tipo-'))).toBe(true);
  });
});
