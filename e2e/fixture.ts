import { expect, test as base } from '@playwright/test';
import { instalarApi } from './api';
import type { TelaAuditada } from './telas';

export const test = base.extend<{ abrir: (tela: TelaAuditada) => Promise<void> }>({
  abrir: async ({ page }, usar) => {
    await usar(async (tela) => {
      const projeto = base.info().project.name;
      base.skip(
        Boolean(tela.projetos && !tela.projetos.includes(projeto)),
        `${tela.nome} só existe em: ${tela.projetos?.join(', ')}`,
      );
      const { naoSimuladas } = await instalarApi(page, tela.persona);
      await page.goto(tela.caminho);
      await expect(page.getByRole('heading', { level: 1, name: tela.titulo }).first()).toBeVisible();
      if (tela.preparar) await tela.preparar(page);
      expect(naoSimuladas, 'rotas que o app pediu e a simulação não tem').toEqual([]);
    });
  },
});
export { expect };
