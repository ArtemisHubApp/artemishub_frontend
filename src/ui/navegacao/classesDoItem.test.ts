import { describe, expect, it } from 'vitest';
import { classesDoItem } from './classesDoItem';

describe('classesDoItem', () => {
  it.each(['lateral', 'inferior'] as const)('no menu %s, o item ativo usa item-ativo com texto creme', (formato) => {
    expect(classesDoItem(formato)({ isActive: true })).toContain('bg-item-ativo text-texto-sobre-acao');
    expect(classesDoItem(formato)({ isActive: false })).not.toContain('item-ativo');
  });
});
