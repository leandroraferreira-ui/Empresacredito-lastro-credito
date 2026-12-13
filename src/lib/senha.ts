export function avaliarSenha(senha: string): { ok: boolean; msg?: string } {
  if (senha.length < 10) return { ok: false, msg: "Use pelo menos 10 caracteres." };
  const tipos = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(senha)).length;
  if (tipos < 3) return { ok: false, msg: "Combine letras maiúsculas, minúsculas, números ou símbolos." };
  return { ok: true };
}
