/** Falha ao falar com a API. Não guarda o que foi enviado nem o texto devolvido. */
export class ErroApi extends Error {
  constructor(
    /** 0 quando não houve resposta. */
    readonly status: number,
    readonly codigo?: string,
    readonly rede = false,
    /** Campos recusados num 422. */
    readonly campos: readonly string[] = [],
    /** O `type` de cada recusa num 422, na ordem dos campos (por exemplo `imagem_tamanho`). */
    readonly tipos: readonly string[] = [],
  ) {
    super(`Falha na API (${status})`);
    this.name = 'ErroApi';
  }
}

/** O login foi aceito, mas a sessão não ficou valendo. */
export class SessaoNaoAberta extends Error {}

/** O cadastro deu certo e o login em seguida falhou: ela precisa entrar, não se cadastrar de novo. */
export class ContaCriadaSemSessao extends Error {}

/** O cookie passou a ser de outra conta (outra aba): nada do que se pediu vale para a tela de antes. */
export class ContaTrocada extends Error {}

/** Há uma pergunta sem resposta na conversa: apagá-la agora a perderia no meio. */
export class ConversaRespondendo extends Error {
  constructor() {
    super('A Artemis ainda está respondendo nesta conversa. Espere a resposta e tente de novo.');
    this.name = 'ConversaRespondendo';
  }
}

/** Ela já pediu para sair: nada mais é gravado nesta sessão. */
export class SaidaEmAndamento extends Error {}

/** A troca de nome ficou sem resposta e a conferência também: pode ter sido salva ou não. */
export class NomeNaoConfirmado extends Error {}

/** O texto da autorização dos dados de impacto mudou: ela precisa ler de novo antes de compartilhar. */
export class ConsentimentoDesatualizado extends Error {}

/** O backend recusou a imagem da Rede: grande demais ou que não é PNG, JPG ou WebP. */
export class ImagemRecusada extends Error {
  constructor(readonly motivo: 'formato' | 'tamanho') {
    super(`Imagem recusada (${motivo})`);
    this.name = 'ImagemRecusada';
  }
}
