const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export const centavosParaReais = (centavos: number) => brl.format(centavos / 100);
export const formatarDataHora = (iso: string) => dataHora.format(new Date(iso));
