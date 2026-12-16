# Rode no Verde

App mobile-first (PWA) para motorista de aplicativo: lucro real por corrida, Copiloto de ofertas,
orçamento particular, abastecimento, manutenção, metas e lembretes. Dados salvos no aparelho (localStorage).

```bash
npm install
npm run dev      # desenvolvimento
npm test         # testes dos cálculos
npm run build    # gera dist/ (site estático)
```

## Instalar no iPhone
Publique a pasta `dist/` em qualquer hospedagem HTTPS (Vercel, Netlify, Cloudflare Pages),
abra no Safari → Compartilhar → **Adicionar à Tela de Início**. Abre em tela cheia, com ícone próprio
e funciona offline.

## Estrutura
- `src/lib/calc.ts` — regras de negócio puras (custo/km, Copiloto, preço particular, manutenção, lembretes)
- `src/lib/store.tsx` — estado global persistido em localStorage
- `src/screens/` — Início, Copiloto, Particular, Abastecer, Manutenção, Lançar, Config
- `src/components/` — UI, gráfico da semana, ícone e splash
