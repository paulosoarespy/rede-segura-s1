import { describe, expect, it } from "vitest";
import { analisar, normalizar, SINAIS, type SinalId } from "../src/detector";

const ids = (texto: string) => analisar(texto).sinais.map((s) => s.sinal.id);

describe("um exemplo por sinal", () => {
  const exemplos: [SinalId, string, string][] = [
    ["familia", "Oi filha, mudei de telefone, salva aí", "mudei de telefone"],
    ["pix", "Consegue me emprestar um dinheiro?", "emprestar um dinheiro"],
    ["codigo", "Me informe a senha do cartão", "informe a senha"],
    ["link", "Veja em tinyurl.com/abc123.", "tinyurl.com/abc123"],
    ["ameaca", "Sua conta foi suspensa.", "conta foi suspensa"],
    ["premio", "Você foi contemplada na promoção", "Você foi contemplada"],
    ["urgencia", "Responda ainda hoje", "Responda ainda hoje"],
  ];

  for (const [id, texto, trecho] of exemplos) {
    it(id, () => {
      const r = analisar(texto);
      expect(r.sinais.map((s) => [s.sinal.id, s.trecho])).toEqual([[id, trecho]]);
    });
  }

  it("todo sinal tem exemplo", () => {
    expect(exemplos.map((e) => e[0]).sort()).toEqual(SINAIS.map((s) => s.id).sort());
  });
});

describe("regras de risco", () => {
  it("R1: pedir código sozinho já é risco alto", () => {
    const r = analisar("Me passa o código que chegou aí");
    expect(r.sinais).toHaveLength(1);
    expect([r.risco, r.regra.id]).toEqual(["alto", "R1"]);
  });

  it("R2: dois sinais dão risco alto", () => {
    const r = analisar("Troquei de número, me manda um Pix");
    expect([r.risco, r.regra.id]).toEqual(["alto", "R2"]);
  });

  it("R3: um sinal dá risco médio", () => {
    const r = analisar("Me manda um Pix de R$ 20 do lanche");
    expect([r.risco, r.regra.id]).toEqual(["medio", "R3"]);
  });

  it("R4: nenhum sinal dá risco baixo", () => {
    const r = analisar("Bom dia! Chego em 10 minutos.");
    expect([r.risco, r.regra.id]).toEqual(["baixo", "R4"]);
  });
});

describe("mensagens que não são pedido de golpe", () => {
  const inocentes = [
    "Não compartilhe sua senha com ninguém",
    "Nunca informe o código de verificação",
    "Não faça Pix para desconhecidos",
    "Me passa o código de rastreio da encomenda?",
    "A aula de hoje foi cancelada",
    "O jogo é hoje, vamos?",
    "Cancelei o cartão, tá?",
  ];
  for (const texto of inocentes) {
    it(texto, () => expect(ids(texto)).toEqual([]));
  }
});

// Erros que o README descreve. Se um deles mudar, o README muda junto.
describe("limites conhecidos", () => {
  it("deixa passar golpe sem nenhum dos sinais", () => {
    expect(analisar("Sua encomenda foi taxada. Pague em https://correios-taxa.com").risco).toBe(
      "baixo",
    );
  });

  it("acusa pergunta comum que fala em código", () => {
    expect(analisar("Qual é o código da sala?").risco).toBe("alto");
  });
});

describe("texto", () => {
  it("ignora acento e caixa", () => {
    expect(ids("ME PASSE O CÓDIGO")).toEqual(ids("me passe o codigo"));
    expect(ids("ME PASSE O CÓDIGO")).toEqual(["codigo"]);
  });

  it("aceita acento separado da letra", () => {
    expect(ids("me passe o código".normalize("NFD"))).toEqual(["codigo"]);
  });

  it("normalizar mantém o tamanho, mesmo com emoji", () => {
    const texto = "Atenção 🙏 mãe, É URGENTE";
    expect(normalizar(texto)).toHaveLength(texto.length);
  });

  it("texto vazio é risco baixo, sem erro", () => {
    expect(analisar("").risco).toBe("baixo");
  });
});
