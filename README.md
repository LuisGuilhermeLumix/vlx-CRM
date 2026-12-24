# Mont Publishing CRM — Lumix Recovery Dashboard

Dashboard de recuperação de vendas via WhatsApp da Mont Publishing (produto inicial: Retrato do Amor).
Duplicado do CRM da Oblivium Digital em 18/12/2026 para servir de base.

Stack: React 19 · TanStack Router · Tailwind 4 · Supabase · Recharts · Vite

## Dados (Supabase REC)

- `vlx_info_br_CRM` — tudo que aparece no CRM (disparos e compras)
- `vlx_crm_products` — view com a lista de produtos do filtro
- `vlx_info_br_wpp_US` — compras aprovadas
- `vlx_info_br_wpp_AC` — leads de pix gerado que receberam disparo
- `vlx_info_br_wpp_descartes` — eventos que chegaram e terminaram sem disparo

## Pendente de adaptação (ainda igual à Oblivium)

- Coluna "Frascos" na tabela de vendas (a Mont Publishing é infoproduto)
- Card "Carrinhos abandonados" conta `Event = abandoned_cart`; na Mont Publishing o evento é só `generated_pix`
- Comissão da Lumix em `src/lib/metrics.ts` (`COMMISSION_RATE`)
- Aba Conferência: fora do menu; depende de RPCs `vlx_conferencia_*` que ainda não existem

## Desenvolvimento local

```bash
npm install
cp .env.example .env   # preencher com as credenciais do Supabase
npm run dev
```

## Deploy no EasyPanel

App tipo Dockerfile conectado a `LuisGuilhermeLumix/vlx-CRM`, porta interna 80, com os Build Args:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
