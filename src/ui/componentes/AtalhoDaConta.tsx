import { NavLink } from 'react-router';
import { CAMINHO_DA_CONTA } from '../navegacao/caminhos';
import { classesDoItem } from '../navegacao/classesDoItem';

interface PropsDoAtalhoDaConta {
  iniciais: string;
  /** `lateral`: no fim do menu, com o texto. `topo`: só o avatar, na barra do celular. */
  formato: 'lateral' | 'topo';
}

const AVATAR = 'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-pilula text-sm font-bold';

const classesDoLateral = classesDoItem('lateral');

function classesDoTopo({ isActive }: { isActive: boolean }): string {
  return `flex size-11 shrink-0 items-center justify-center rounded-pilula ${isActive ? 'bg-acao' : 'hover:bg-fundo'}`;
}

/** Avatar com as iniciais, que leva a Minha conta. */
export function AtalhoDaConta({ iniciais, formato }: PropsDoAtalhoDaConta) {
  return (
    // No lateral o nome vem do texto visível (WCAG 2.5.3); só o topo, que não tem texto, precisa do aria-label.
    <NavLink
      to={CAMINHO_DA_CONTA}
      aria-label={formato === 'topo' ? 'Minha conta' : undefined}
      className={formato === 'topo' ? classesDoTopo : classesDoLateral}
    >
      <span aria-hidden="true" className={`${AVATAR} bg-superficie-suave text-marca`}>
        {iniciais}
      </span>
      {formato === 'lateral' && <span>Minha conta</span>}
    </NavLink>
  );
}
