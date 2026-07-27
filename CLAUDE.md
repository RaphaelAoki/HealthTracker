# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # Start Expo dev server (scan QR with Expo Go)
npm run android    # Start with Android emulator
npm run ios        # Start with iOS simulator
npm run web        # Start for web
npm run lint       # Run ESLint
npm test           # Run Jest tests
npm run test:watch # Run Jest in watch mode
npm run reset-project  # Move starter code to app-example/ and create blank app/
```

## Architecture

This is a React Native app (Expo SDK 54, React 19) using **file-based routing** via `expo-router`. The New Architecture (`newArchEnabled: true`) and React Compiler are enabled.

### Routing

`app/` is the route tree. `_layout.tsx` files define nested navigators:

- `app/_layout.tsx` — root Stack navigator, wraps everything in `GluestackUIProvider` (mode hardcoded to `"dark"`) and `ThemeProvider` from React Navigation (which does follow `useColorScheme`). Exports `unstable_settings = { anchor: '(tabs)' }` to prevent a flash of the root screen on load.
- `app/(tabs)/_layout.tsx` — bottom tab navigator with three tabs: Home, Explore, Test

### Path aliases

`@/` resolves to the project root (configured in [babel.config.js](babel.config.js) via `babel-plugin-module-resolver`). Use `@/src/...`, `@/constants/...`, etc.

### Styling

Two styling systems are used together:

1. **NativeWind v4** — Tailwind CSS utility classes on React Native components. Configured in [tailwind.config.js](tailwind.config.js). Color tokens (primary, secondary, error, etc.) are CSS variables resolved at runtime by Gluestack.
2. **Gluestack UI** — component library (`@gluestack-ui/themed`). The provider lives in `src/components/ui/gluestack-ui-provider/`. The config in `src/components/ui/gluestack-ui-provider/config.ts` maps CSS variables to Gluestack's token system.

Dark mode: `GluestackUIProvider` is hardcoded to `mode="dark"` in `app/_layout.tsx` — change it there to make Gluestack components theme-aware. React Navigation's `ThemeProvider` already adapts dynamically via `useColorScheme`.

`tailwind-variants` is available for composing conditional class strings. `@legendapp/motion` is available for animations. `react-aria` / `react-stately` are available for accessible headless UI primitives.

### Source layout

- `app/` — screens and route layouts only
- `src/components/` — shared UI components; `src/components/ui/` holds Gluestack-integrated primitives
- `src/hooks/` — `useColorScheme`, `useThemeColor`
- `constants/theme.ts` — `Colors` and `Fonts` tokens used by the tab navigator and themed components

### Context management between sessions

Use `/compact` ao final de cada parte concluída (ou quando o contexto da sessão estiver longo). Isso comprime o histórico e libera espaço para continuar sem perder rastreio do trabalho. Recomendado especialmente antes de iniciar uma nova parte do desenvolvimento.

### Git branch convention

| Prefixo | Quando usar | Exemplo |
|---|---|---|
| `setup/` | Configuração de infra, dependências, tooling | `setup/sqlite-zustand` |
| `feature/` | Nova funcionalidade | `feature/weight-tracking` |
| `fix/` | Correção de bug | `fix/bmi-calculation` |
| `release/` | Preparação de versão para deploy | `release/v1.0.0` |

Branch principal de desenvolvimento: `feature/health-tracking-mvp`. Sub-branches saem dela e fazem merge de volta ao concluir.

### Platform-specific files

Expo resolves `.ios.tsx`, `.web.ts`, etc. automatically. Examples: `icon-symbol.ios.tsx` uses SF Symbols; `icon-symbol.tsx` is the fallback. `use-color-scheme.web.ts` overrides the hook for web.
