import { describe, expect, it } from 'vitest';
import { mesmoEmail } from './email';

describe('mesmoEmail', () => {
  it('ignora espaços nas pontas e maiúsculas', () => {
    expect(mesmoEmail('  Juliana@Example.COM ', 'juliana@example.com')).toBe(true);
    expect(mesmoEmail('marina@example.com', 'juliana@example.com')).toBe(false);
  });
});
