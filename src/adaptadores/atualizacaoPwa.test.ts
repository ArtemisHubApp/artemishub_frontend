import { describe, expect, it, vi } from 'vitest';
import { criarAtualizacaoPwa } from './atualizacaoPwa';

class TrabalhadorFalso extends EventTarget {
  state: ServiceWorkerState = 'installing';
  postMessage = vi.fn();

  mudarPara(estado: ServiceWorkerState) {
    this.state = estado;
    this.dispatchEvent(new Event('statechange'));
  }
}

class RegistroFalso extends EventTarget {
  installing: TrabalhadorFalso | null = null;
  waiting: TrabalhadorFalso | null = null;
}

/** `controlada`: já havia um service worker cuidando da página. */
function montar({ controlada = true, registro = new RegistroFalso() } = {}) {
  const trabalhadores = { controller: controlada ? {} : null, register: vi.fn(async () => registro) };
  const recarregar = vi.fn();
  const porta = criarAtualizacaoPwa(trabalhadores as unknown as ServiceWorkerContainer, recarregar);
  const avisar = vi.fn();
  porta.aoHaverVersaoNova(avisar);
  return { porta, registro, trabalhadores, recarregar, avisar };
}

/** Espera o registro responder. */
const registrar = () => new Promise((pronto) => setTimeout(pronto));

function chegaVersaoNova(registro: RegistroFalso): TrabalhadorFalso {
  const novo = new TrabalhadorFalso();
  registro.installing = novo;
  registro.dispatchEvent(new Event('updatefound'));
  registro.installing = null;
  registro.waiting = novo;
  novo.mudarPara('installed');
  return novo;
}

const comEspera = () => {
  const registro = new RegistroFalso();
  registro.waiting = new TrabalhadorFalso();
  registro.waiting.state = 'installed';
  return registro;
};

describe('atualização do app instalado', () => {
  it('registra o sw.js da raiz', async () => {
    const { trabalhadores } = montar();
    await registrar();
    expect(trabalhadores.register).toHaveBeenCalledWith('/sw.js');
  });

  it('avisa quando uma versão nova termina de instalar, sem trocar nem recarregar sozinha', async () => {
    const { registro, recarregar, avisar } = montar();
    await registrar();
    const novo = chegaVersaoNova(registro);
    expect(avisar).toHaveBeenCalledTimes(1);
    expect(novo.postMessage).not.toHaveBeenCalled();
    expect(recarregar).not.toHaveBeenCalled();
  });

  it('avisa da versão que já estava esperando ao abrir, mesmo para quem se inscreve depois', async () => {
    const { porta, avisar } = montar({ registro: comEspera() });
    await registrar();
    const depois = vi.fn();
    porta.aoHaverVersaoNova(depois);
    expect(avisar).toHaveBeenCalledTimes(1);
    expect(depois).toHaveBeenCalledTimes(1);
  });

  it('a primeira instalação não é versão nova', async () => {
    const { registro, avisar } = montar({ controlada: false });
    await registrar();
    chegaVersaoNova(registro);
    expect(avisar).not.toHaveBeenCalled();
  });

  it('atualizar manda a versão nova assumir e só recarrega depois de ativada', async () => {
    const { porta, registro, recarregar } = montar();
    await registrar();
    const novo = chegaVersaoNova(registro);
    porta.atualizar();
    expect(novo.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(recarregar).not.toHaveBeenCalled();
    novo.mudarPara('activated');
    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  it('se outra aba já atualizou, esta não recarrega sozinha, só quando ela pede', async () => {
    const { porta, registro, recarregar } = montar();
    await registrar();
    const novo = chegaVersaoNova(registro);
    registro.waiting = null;
    novo.mudarPara('activated');
    expect(recarregar).not.toHaveBeenCalled();
    porta.atualizar();
    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  it('sem service worker (desenvolvimento ou navegador antigo) não faz nada', () => {
    const porta = criarAtualizacaoPwa(undefined, vi.fn());
    const avisar = vi.fn();
    porta.aoHaverVersaoNova(avisar);
    expect(avisar).not.toHaveBeenCalled();
  });

  it('se o registro falhar, o app segue sem aviso', async () => {
    const trabalhadores = { controller: null, register: vi.fn(() => Promise.reject(new Error('bloqueado'))) };
    const porta = criarAtualizacaoPwa(trabalhadores as unknown as ServiceWorkerContainer, vi.fn());
    const avisar = vi.fn();
    porta.aoHaverVersaoNova(avisar);
    await registrar();
    expect(avisar).not.toHaveBeenCalled();
  });
});
