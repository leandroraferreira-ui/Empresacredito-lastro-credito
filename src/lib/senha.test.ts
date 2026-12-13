import { describe, expect, it } from "vitest";
import { avaliarSenha } from "./senha";

describe("avaliarSenha", () => {
  it("rejeita curta ou pouco variada", () => {
    expect(avaliarSenha("Ab1!").ok).toBe(false);
    expect(avaliarSenha("abcdefghijkl").ok).toBe(false);
  });
  it("aceita senha forte", () => expect(avaliarSenha("Credito2026!seguro").ok).toBe(true));
});
