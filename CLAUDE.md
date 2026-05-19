# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # Start Expo dev server (scan QR with Expo Go)
npm run android    # Start with Android emulator
npm run ios        # Start with iOS simulator
npm run web        # Start for web
npm run lint       # Run ESLint
npm run reset-project  # Move starter code to app-example/ and create blank app/
```

## Architecture

This is a React Native app (Expo SDK 54, React 19) using **file-based routing** via `expo-router`. The New Architecture (`newArchEnabled: true`) and React Compiler are enabled.

### Routing

`app/` is the route tree. `_layout.tsx` files define nested navigators:

- `app/_layout.tsx` — root Stack navigator, wraps everything in `GluestackUIProvider` (dark mode forced) and `ThemeProvider` from React Navigation
- `app/(tabs)/_layout.tsx` — bottom tab navigator with three tabs: Home, Explore, Test

### Path aliases

`@/` resolves to the project root (configured in [babel.config.js](babel.config.js) via `babel-plugin-module-resolver`). Use `@/src/...`, `@/constants/...`, etc.

### Styling

Two styling systems are used together:

1. **NativeWind v4** — Tailwind CSS utility classes on React Native components. Configured in [tailwind.config.js](tailwind.config.js). Color tokens (primary, secondary, error, etc.) are CSS variables resolved at runtime by Gluestack.
2. **Gluestack UI** — component library (`@gluestack-ui/themed`). The provider lives in `src/components/ui/gluestack-ui-provider/`. The config in `src/components/ui/gluestack-ui-provider/config.ts` maps CSS variables to Gluestack's token system.

Dark mode: controlled by `useColorScheme` (`src/hooks/use-color-scheme.ts`). The root layout hardcodes `GluestackUIProvider mode="dark"` — adjust here to make it dynamic.

### Source layout

- `app/` — screens and route layouts only
- `src/components/` — shared UI components; `src/components/ui/` holds Gluestack-integrated primitives
- `src/hooks/` — `useColorScheme`, `useThemeColor`
- `constants/theme.ts` — `Colors` and `Fonts` tokens used by the tab navigator and themed components

### Platform-specific files

Expo resolves `.ios.tsx`, `.web.ts`, etc. automatically. Examples: `icon-symbol.ios.tsx` uses SF Symbols; `icon-symbol.tsx` is the fallback. `use-color-scheme.web.ts` overrides the hook for web.
