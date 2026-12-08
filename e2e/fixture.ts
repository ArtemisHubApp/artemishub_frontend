import { expect, test as base } from '@playwright/test';
import { instalarApi } from './api';
import type { Tela } from './telas';

export const test = base.extend<{ abrir: (tela: Tela) => Promise<void> }>({
  abrir: async ({ page }, usar) => {
    await usar(async (tela) => {
      const { naoSimuladas } = await instalarApi(page, tela.persona);
      await page.goto(tela.caminho);
      await expect(page.getByRole('heading', { level: 1, name: tela.titulo }).first()).toBeVisible();
      expect(naoSimuladas, 'rotas que o app pediu e a simulação não tem').toEqual([]);
    });
  },
});
export { expect };
