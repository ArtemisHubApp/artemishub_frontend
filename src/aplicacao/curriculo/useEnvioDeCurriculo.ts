import { useEffect, useState, useSyncExternalStore } from 'react';
import { useConversasDaConta } from '../oraculo/ConversasDaConta';
import { useOraculo } from '../oraculo/OraculoProvider';
import { useSessao } from '../sessao/Sessao';
import { criarEnvio } from './envio';

/** Um envio de currículo da tela que o chama: sair dela descarta o arquivo e o texto. */
export function useEnvioDeCurriculo() {
  const { curriculo } = useOraculo();
  const { conta } = useConversasDaConta();
  const { conferirConta, curriculoNoAr } = useSessao();
  const [envio] = useState(() =>
    criarEnvio({ porta: curriculo, conferir: () => conferirConta(conta), aoGravar: curriculoNoAr }),
  );
  useEffect(() => () => envio.fechar(), [envio]);
  const passo = useSyncExternalStore(envio.assinar, envio.ler);
  return { passo, envio };
}
