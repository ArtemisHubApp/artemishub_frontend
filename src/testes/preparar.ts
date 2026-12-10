import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { definirLargura, definirSistemaEscuro } from './largura';

beforeEach(() => {
  definirSistemaEscuro(false);
  definirLargura(375);
});
afterEach(() => {
  cleanup();
  // A escolha do tema fica no aparelho; entre um teste e outro, o aparelho volta ao começo.
  localStorage.clear();
  delete document.documentElement.dataset.tema;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

// O jsdom não tem o `dialog` modal: o suficiente para abrir e fechar (foco e Esc são do app).
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};
