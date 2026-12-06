# PharmaSim — Simulador Farmacológico Interativo (Web App / PWA)

Aplicação web progressiva (PWA) responsiva para desktop e iPhone/iOS construída com **React + TypeScript + Vite + Tailwind CSS v4 + Express (`server.ts`)**.

## Recursos Principais

- **5 Abas Integradas**: Início, Corpo PK (15 órgãos animados), Alvos (30 tipos celulares + 22 subtipos microbianos animados em Canvas), Hepatócito (vias portal-biliar, CYP450 Fase I e conjugação Fase II) e Tabela Comparativa.
- **Catálogo Farmacológico**: 194 fármacos curados com persistência local de fármacos sintetizados via IA.
- **Curvas Farmacocinéticas (Bateman)**: Absorção, $C_{\max}$, $T_{\max}$, $t_{1/2}$ e depuração em tempo real.
- **Comandos de Voz (`pt-BR`)**: Reconhecimento de fala via Web Speech API.
- **Módulo DrugBank + PubChem + Gemini**: Consulta estruturada no backend (`/api/drugs/synthesize`) com streaming SSE e fallback resiliente.
- **Tema Claro / Escuro & PWA**: Alternância de tema com ciano elétrico, funcionamento offline via Service Worker e instalação em desktop e iOS Safari.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

Defina `GEMINI_API_KEY` no ambiente para habilitar a síntese de novos fármacos via `/api/drugs/synthesize`.

## Build de Produção

```bash
npm run lint
npm run build
npm run start
```
