import { auditar, EXCECOES_DO_AXE } from './axe';
import { expect, TEMAS, test } from './fixture';
import { telasAuditadas } from './telas';

for (const tela of telasAuditadas()) {
  for (const tema of TEMAS) {
    test(`${tela.nome} · ${tema}: axe sem violação grave`, async ({ page, abrir }, testInfo) => {
      await abrir(tela, tema);
      const { graves, leves } = await auditar(page, tela.caminho, tema);
      for (const leve of leves) testInfo.annotations.push({ type: 'axe (não reprova)', description: leve });
      expect(graves).toEqual([]);
    });
  }
}

test('toda exceção do axe tem motivo', () => {
  expect(EXCECOES_DO_AXE.filter((excecao) => excecao.motivo.trim() === '')).toEqual([]);
});
