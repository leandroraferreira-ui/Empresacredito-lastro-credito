import { describe, expect, it } from "vitest";
import { analisarOferta, metaMensal, CONFIG_PADRAO as C, custoKm, diasAte, lembrete, metaDia, num, precoParticular, statusManutencao } from "./calc";

describe("custo real", () => {
  it("bate com o perfil calibrado: 0,46 + 0,61 + 0,13 = 1,20", () => {
    expect(custoKm(C)).toEqual({ combustivel: 0.46, fixo: 0.61, manutencao: 0.13, total: 1.2 });
  });
  it("meta diária = 6000 / 26 → R$ 231", () => expect(metaDia(C)).toBe(231));
});

describe("copiloto", () => {
  const base = { kmBusca: 1, kmCorrida: 9, kmVolta: 0, tempoMin: 20 };
  it("ACEITA quando R$/km ≥ 2,30, R$/h ≥ 35 e km morto < 30%", () => {
    const a = analisarOferta({ ...base, valor: 25 }, C);
    expect(a.kmTotal).toBe(10);
    expect(a.custo).toBe(12);
    expect(a.lucro).toBe(13);
    expect(a.rHora).toBe(39);
    expect(a.veredito).toBe("ACEITA");
  });
  it("PENSA entre 2,00 e 2,29", () => expect(analisarOferta({ ...base, valor: 21 }, C).veredito).toBe("PENSA"));
  it("PENSA quando km morto ≥ 30% mesmo com R$/km bom", () =>
    expect(analisarOferta({ kmBusca: 4, kmCorrida: 6, kmVolta: 0, tempoMin: 15, valor: 30 }, C).veredito).toBe("PENSA"));
  it("REJEITA abaixo de 2,00 com 'Você paga pra levar'", () => {
    const a = analisarOferta({ ...base, valor: 15 }, C);
    expect(a.veredito).toBe("REJEITA");
    expect(a.motivos[0]).toMatch(/Você paga pra levar/);
  });
  it("volta vazia entra no km total", () => expect(analisarOferta({ ...base, kmVolta: 9, valor: 30 }, C).kmTotal).toBe(19));
});

describe("particular", () => {
  it("arredonda pra cima de 5 em 5", () => {
    // 20 km ida + volta = 40 km; custo 48 + lucro 48 = 96 → 100
    expect(precoParticular({ kmIda: 20, voltaVazia: true, pedagio: 0, lucroKm: 1.2 }, C).preco).toBe(100);
    // 10 km só ida + pedágio 7: 12 + 7 + 12 = 31 → 35
    expect(precoParticular({ kmIda: 10, voltaVazia: false, pedagio: 7, lucroKm: 1.2 }, C).preco).toBe(35);
  });
});

describe("manutenção e lembretes", () => {
  it("status por faixa", () => {
    expect(statusManutencao(40000, 10000, 45000).nivel).toBe("ok");
    expect(statusManutencao(40000, 10000, 49200).texto).toBe("⚠️ Faltam 800 km");
    expect(statusManutencao(40000, 10000, 50500).nivel).toBe("vencido");
  });
  it("dias até vencimento", () => {
    const d = new Date(2026, 11, 7); // 7/dez
    expect(diasAte(10, d)).toBe(3);
    expect(diasAte(7, d)).toBe(0);
    expect(diasAte(5, d)).toBe(29); // 5/jan
    expect(lembrete(0).texto).toBe("🚨 VENCE HOJE");
    expect(lembrete(3).texto).toBe("⚠️ Vence em 3 dias");
    expect(lembrete(4).texto).toBe("✅ Em dia");
  });
});

describe("meta mensal", () => {
  it("sem dados usa a margem do verde: (2,30 − 1,20) ÷ 2,30", () => {
    const m = metaMensal(C, { lucro: 0, bruto: 0, diasTrabalhados: 0 });
    expect(m.falta).toBe(6000);
    expect(Math.round(m.faturarFalta)).toBe(Math.round(6000 / (1.1 / 2.3)));
    expect(m.diasRestantes).toBe(26);
  });
  it("com dados usa a margem real do mês", () => {
    const m = metaMensal(C, { lucro: 3000, bruto: 6000, diasTrabalhados: 13 });
    expect(m.falta).toBe(3000);
    expect(m.faturarFalta).toBe(6000);
    expect(m.faturarPorDia).toBeCloseTo(6000 / 13);
  });
});

it("num aceita formato brasileiro", () => {
  expect(num("4,00")).toBe(4);
  expect(num("1.234,56")).toBe(1234.56);
  expect(num("8.7")).toBe(8.7);
  expect(num("")).toBe(0);
});
