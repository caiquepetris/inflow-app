# InFlow

App Android (React Native + Expo) para organizar e monitorar estudos: disciplinas e tarefas, cronômetro com modo foco, relatórios e metas, grupos e plano Premium.

Baseado no protótipo "InFlow - Onboarding e app" (telas 0 a 24, modo claro e escuro) e no Levantamento de Requisitos v1.6.

## Stack

- Expo SDK 58, React Native 0.88, TypeScript (strict)
- Expo Router (rotas em `src/app`)
- Supabase Auth (opcional; sem ele o app roda em modo local)
- AsyncStorage para persistência local

## Rodando

```bash
npm install
cp .env.example .env   # opcional: preencha para usar o Supabase
npx expo start
```

Abra no Expo Go (Android) ou use `npm run android`. Checagem de tipos: `npm run typecheck`.

Sem as variáveis `EXPO_PUBLIC_SUPABASE_*`, o login funciona em **modo local**: contas e dados ficam só no aparelho (senha com SHA-256 salgado). Serve para desenvolver e demonstrar.

## O que está implementado

| Área | Telas | Regras do documento aplicadas |
| --- | --- | --- |
| Onboarding | splash, boas-vindas, explicação | aparece antes de criar conta |
| Conta | criar conta, entrar, recuperar senha | usuário até 15 caracteres, senha com letras e números, bloqueio de 15 min após 5 tentativas erradas, link de recuperação (15 min) |
| Disciplinas | lista, nova/editar, detalhe, nova tarefa | nome único, cor e ícone, plano Grátis até 20 disciplinas |
| Foco | timer Pomodoro (25 min) ou livre, apps permitidos, app bloqueado, resumo | pausar/retomar, sequência de dias, InFlow sempre liberado |
| Relatórios | dia/semana/mês, meta diária, sequência, mais estudada | meta configurável |
| Grupos | lista e busca, criar, chat, detalhes | público, privado com senha ou com aprovação; mensagens efêmeras (24h/7d); limite de 30 membros (1.000 no Premium) |
| Conta/Config. | perfil, aparência claro/escuro, lembretes, Wi-Fi, meta, excluir conta | exclusão com 30 dias para desistir (reativa ao entrar de novo) |
| Premium | planos, limite atingido, assinatura | 5 cards com IA por dia no Grátis |
| Cards com IA | gerar e exportar para o Anki (TSV) | limite diário do plano |

## Limitações conhecidas (próximos passos)

- **Bloqueio real de apps**: o Expo não bloqueia outros apps. Hoje o bloqueio é simulado: ao sair do InFlow durante o foco, ao voltar aparece a tela "Este app está bloqueado". O bloqueio real no Android exige módulo nativo (UsageStats + overlay/serviço de acessibilidade) e um development build.
- **Grupos**: usam dados de demonstração locais (`src/services/groupsSeed.ts`). Falta criar as tabelas no Supabase com RLS e Realtime para o chat.
- **Cards com IA**: com Supabase configurado chama a Edge Function `generate-cards` (a criar); sem ela usa uma heurística local simples.
- **Assinatura**: o botão só ativa o Premium em modo de desenvolvimento (`__DEV__`). Falta integrar a Google Play Billing (por exemplo com RevenueCat). O preço mensal (R$ 14,90) foi deduzido do desconto de 33% do anual; confirme o valor.
- **Login com Google**, **foto de perfil**, **lembretes (notificações)** e **Sentry** ainda não foram ligados.
- **Excluir conta no backend**: localmente a conta fica pendente por 30 dias; a remoção definitiva precisa de uma função no servidor.
- **Ícone e splash**: adicione os arquivos em `assets/` e referencie em `app.json`.

## Estrutura

```
src/
  app/          rotas (Expo Router): (onboarding), (auth), (tabs), disciplina, grupo, foco, conta, premium
  components/   ui.tsx (Screen, Button, Input...), Icon.tsx
  store/        index.tsx (dados persistidos), focus.tsx (sessão de foco)
  services/     auth (Supabase/local), supabase, cards, groupsSeed
  lib/          format, stats, validators
  theme/        paletas clara e escura
```
