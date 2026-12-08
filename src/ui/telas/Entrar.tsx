import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { EstruturaComPainel } from '../componentes/EstruturaComPainel';
import { EstruturaPublica } from '../componentes/EstruturaPublica';
import { FormularioDeEntrar } from '../entrada/FormularioDeEntrar';
import { PainelDeDestaques } from '../entrada/PainelDeDestaques';
import { useCadastro } from '../formularios/Cadastro';
import { useLogin } from '../formularios/Login';
import { useTelaLarga } from '../navegacao/useTelaLarga';

const DESCRICAO_COMPLETA = 'Que bom te ver de novo. Seu alvo e suas conversas estão te esperando.';
const DESCRICAO_CURTA = 'Que bom te ver de novo.';

/** O que aconteceu antes de ela chegar aqui, ou enquanto estava aqui. */
function useNoticia(): string | undefined {
  const { expirou } = useSessao();
  const { criada, porVer } = useCadastro();
  if (criada) return 'Conta criada. Entre para continuar.';
  if (porVer) return 'Sua conta não foi criada. Abra Criar conta para ver o motivo.';
  return expirou ? 'Sua sessão terminou. Entre de novo.' : undefined;
}

export function Entrar() {
  const { enviando } = useSessao();
  const telaLarga = useTelaLarga();
  const noticia = useNoticia();
  const { erro, entrar } = useLogin();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const aviso = useRef<HTMLParagraphElement>(null);
  /** Com o envio feito aqui, o botão carregando já diz; o texto é para quem chegou com um pendente. */
  const [enviouDaqui, setEnviouDaqui] = useState(false);

  useEffect(() => aviso.current?.focus(), [erro]);

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    setEnviouDaqui(true);
    void entrar(email, senha);
  }

  const formulario = (
    <FormularioDeEntrar
      descricao={telaLarga ? DESCRICAO_COMPLETA : DESCRICAO_CURTA}
      noticia={noticia}
      enviando={enviando}
      enviouDaqui={enviouDaqui}
      erro={erro}
      avisoRef={aviso}
      email={email}
      senha={senha}
      aoMudarEmail={setEmail}
      aoMudarSenha={setSenha}
      aoEnviar={aoEnviar}
    />
  );

  if (telaLarga)
    return <EstruturaComPainel painel={<PainelDeDestaques compacto={false} />}>{formulario}</EstruturaComPainel>;
  return <EstruturaPublica>{formulario}</EstruturaPublica>;
}
