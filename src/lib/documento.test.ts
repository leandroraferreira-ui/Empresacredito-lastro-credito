import { describe, expect, it } from "vitest";
import { cnpjValido, cpfValido, formatarCNPJ, formatarCPF } from "./documento";

describe("CPF", () => {
  it("aceita CPF válido com ou sem máscara", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("52998224725")).toBe(true);
  });
  it("rejeita dígito errado, repetidos e tamanho inválido", () => {
    expect(cpfValido("529.982.247-24")).toBe(false);
    expect(cpfValido("111.111.111-11")).toBe(false);
    expect(cpfValido("1234")).toBe(false);
  });
  it("formata", () => expect(formatarCPF("52998224725")).toBe("529.982.247-25"));
});

describe("CNPJ", () => {
  it("aceita CNPJ válido", () => {
    expect(cnpjValido("11.222.333/0001-81")).toBe(true);
    expect(cnpjValido("11444777000161")).toBe(true);
  });
  it("rejeita inválidos", () => {
    expect(cnpjValido("11.222.333/0001-80")).toBe(false);
    expect(cnpjValido("00000000000000")).toBe(false);
  });
  it("formata", () => expect(formatarCNPJ("11222333000181")).toBe("11.222.333/0001-81"));
});
