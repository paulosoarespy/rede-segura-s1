import { describe, expect, it } from "vitest";
import { CENARIOS } from "../src/cenarios";
import { analisar, type SinalId } from "../src/detector";

const SINAIS_POR_CENARIO: Record<string, SinalId[]> = {
  parente: ["familia", "pix", "urgencia"],
  banco: ["codigo"],
  inss: ["link", "ameaca", "urgencia"],
  premio: ["premio"],
  codigo: [],
  ok: [],
};

describe("cenários da apresentação", () => {
  for (const c of CENARIOS) {
    it(`${c.rotulo}: risco ${c.riscoEsperado}`, () => {
      const r = analisar(c.mensagem);
      expect(r.risco).toBe(c.riscoEsperado);
      expect(r.sinais.map((s) => s.sinal.id)).toEqual(SINAIS_POR_CENARIO[c.id]);
    });

    it(`${c.rotulo}: cada trecho existe na mensagem`, () => {
      for (const s of analisar(c.mensagem).sinais) expect(c.mensagem).toContain(s.trecho);
    });
  }
});
