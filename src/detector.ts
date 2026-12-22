/**
 * Rede Segura: detector de sinais de golpe.
 *
 * Protótipo da frente "Isso é golpe?". A análise é por regras: cada sinal é
 * uma lista de padrões de texto, separada do código que a percorre. Nenhum
 * modelo de IA é usado e a mensagem não sai do navegador.
 *
 * 1. O texto é normalizado (minúsculas, sem acento) para "código" e "CODIGO"
 *    darem no mesmo.
 * 2. Cada sinal guarda o trecho da mensagem que o disparou, para a pessoa ver
 *    o motivo.
 * 3. O nível de risco sai da primeira regra que valer, na ordem de REGRAS.
 */

export type SinalId =
  | "familia"
  | "pix"
  | "codigo"
  | "link"
  | "ameaca"
  | "premio"
  | "urgencia";

export type Risco = "alto" | "medio" | "baixo";

export interface Sinal {
  id: SinalId;
  nome: string;
  /** O que a pessoa deve fazer quando este sinal aparece. */
  fazer: string;
  /** Aplicados ao texto normalizado: escreva sem acento e em minúsculas. */
  padroes: RegExp[];
}

/* ---------- base de sinais ---------- */

/** A ordem é a de exibição: primeiro o que mais ajuda a pessoa a agir. */
export const SINAIS: Sinal[] = [
  {
    id: "familia",
    nome: "Diz ter trocado de número",
    fazer: "Ligue para o número antigo da pessoa.",
    padroes: [
      /\b(troquei|mudei) (de|o|meu) (numero|celular|telefone|chip|whatsapp)\b/g,
      /\bmeu (novo numero|numero novo)\b/g,
    ],
  },
  {
    id: "pix",
    nome: "Pede Pix ou dinheiro",
    fazer: "Não faça nenhum Pix antes de confirmar por outro canal.",
    padroes: [
      /\b(mand(a|ar|e)|fa(z|zer|ca)|envi(a|ar|e)|transf(ere|erir|ira)|deposit(a|ar|e)|pag(a|ar|ue)|empresta(r)?)\b[^.!?\n]{0,30}?(\bpix\b|\btransferencia\b|\bdinheiro\b|\br\$ ?\d[\d.,]*)/g,
    ],
  },
  {
    id: "codigo",
    nome: "Pede senha ou código",
    fazer: "Não passe senha nem código. Banco nunca pede isso por mensagem.",
    padroes: [
      /\b(pass(a|ar|e)|mand(a|ar|e)|envi(a|ar|e)|inform(a|ar|e)|confirm(a|ar|e)|digit(a|ar|e)|compartilh(a|ar|e)|fal(a|ar|e)|preciso d[aeo]|qual e|qual o)\b[^.!?\n]{0,40}?\b(senha|token|cvv|codigo(?! (de rastreio|de barras|do produto|do cupom|postal)))\b/g,
    ],
  },
  {
    id: "link",
    nome: "Link encurtado",
    fazer: "Não clique no link. Abra o site ou o app oficial por conta própria.",
    padroes: [
      /\b(bit\.ly|tinyurl\.com|cutt\.ly|encurtador\.com\.br|is\.gd|t\.co|goo\.gl|ow\.ly|rebrand\.ly|shorturl\.at|tiny\.cc)\/[^\s.,!?]+/g,
    ],
  },
  {
    id: "ameaca",
    nome: "Ameaça de bloqueio",
    fazer: "Confira a situação no app ou no telefone oficial da instituição.",
    padroes: [
      /\b(conta|cartao|beneficio|aposentadoria|cpf|cnh|acesso|linha|whatsapp|pix)\b[^.!?\n]{0,30}?\b(bloque|cancel|suspen|desativ|encerrad)\w*/g,
      /\b(bloqueio|bloqueamos|bloquearemos|cancelamento|cancelamos|cancelaremos|suspensao|suspendemos|suspenderemos)\b[^.!?\n]{0,20}?\b(conta|cartao|beneficio|aposentadoria|cpf|cnh|acesso|linha|whatsapp|pix)\b/g,
    ],
  },
  {
    id: "premio",
    nome: "Promessa de prêmio",
    fazer: "Desconfie de prêmio que você não pediu e não informe seus dados.",
    padroes: [
      /\b(voce )?foi (sortead|contemplad|premiad)[oa]\b/g,
      /\bganh(ou|ador|adora)\b[^.!?\n]{0,30}?(\b(premio|celular|iphone|carro|moto|tv|viagem|brinde|vale)\b|\br\$ ?\d[\d.,]*)/g,
      /\b(resgat(ar|e)|retir(ar|e)|receber|receba)\b[^.!?\n]{0,20}?\bpremio\b/g,
    ],
  },
  {
    id: "urgencia",
    nome: "Cria urgência",
    fazer: "Pare antes de agir. A pressa faz parte do golpe.",
    padroes: [
      /\burgen(te|temente|cia)\b/g,
      /\bimediat(o|a|amente)\b/g,
      /\b(regularize|clique|acesse|pague|responda|confirme|resolva|atualize|evite)\b[^.!?\n]{0,30}?\b(agora|hoje|ja)\b/g,
      /\b(ainda|ate) hoje\b/g,
      /\bultim[ao] (chance|aviso)\b/g,
    ],
  },
];

/* ---------- regras de risco ---------- */

export interface Regra {
  id: string;
  se: string;
  risco: Risco;
  vale: (sinais: SinalId[]) => boolean;
}

/** Prioridade ordenada: a primeira regra que valer define o risco. */
export const REGRAS: Regra[] = [
  {
    id: "R1",
    se: "pede senha ou código",
    risco: "alto",
    vale: (s) => s.includes("codigo"),
  },
  { id: "R2", se: "2 ou mais sinais", risco: "alto", vale: (s) => s.length >= 2 },
  { id: "R3", se: "1 sinal", risco: "medio", vale: (s) => s.length === 1 },
  { id: "R4", se: "nenhum sinal", risco: "baixo", vale: () => true },
];

/* ---------- análise ---------- */

export interface SinalEncontrado {
  sinal: Sinal;
  /** Trecho literal da mensagem que disparou o sinal. */
  trecho: string;
}

export interface Analise {
  risco: Risco;
  regra: Regra;
  sinais: SinalEncontrado[];
}

/** Minúsculas e sem acento, com o mesmo tamanho do original para os índices baterem. */
export function normalizar(texto: string): string {
  return texto
    .split("")
    .map((c) => {
      const n = c
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      return n.length === 1 ? n : c;
    })
    .join("");
}

/** "Não compartilhe o código" é orientação, não pedido. */
const NEGADO = /\b(nao|nunca|jamais)( \w+)? $/;

function procurar(original: string, normalizado: string, padroes: RegExp[]): string | null {
  for (const padrao of padroes) {
    for (const m of normalizado.matchAll(padrao)) {
      if (NEGADO.test(normalizado.slice(0, m.index))) continue;
      return original.slice(m.index, m.index + m[0].length);
    }
  }
  return null;
}

export function analisar(mensagem: string): Analise {
  // NFC junta letra e acento colados de fontes que os separam.
  const original = mensagem.normalize("NFC");
  const normalizado = normalizar(original);

  const sinais = SINAIS.flatMap((sinal) => {
    const trecho = procurar(original, normalizado, sinal.padroes);
    return trecho ? [{ sinal, trecho }] : [];
  });

  const ids = sinais.map((s) => s.sinal.id);
  const regra = REGRAS.find((r) => r.vale(ids))!;
  return { risco: regra.risco, regra, sinais };
}
