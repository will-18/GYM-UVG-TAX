HealthyStart (Expo) — Arquitectura por features

Resumen
- App para hábitos saludables con Auth Firebase, Onboarding, Rendimiento, Nutrición y Entrenamiento.
- Arquitectura modular en `app/src`, estado global con Zustand, UI con react-native-paper, gráficos con victory-native.

Requisitos
- Node 18+, Expo CLI (`npx expo`), Android SDK (para emulador).

Instalación
1) Desde la carpeta `GYM-UVG` instala dependencias:
   - Expo mapea versiones, usa:
     - npx expo install firebase @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-gesture-handler react-native-reanimated react-native-safe-area-context react-native-screens @react-native-async-storage/async-storage @react-native-community/netinfo react-native-paper victory-native react-native-svg zod date-fns zustand
2) Configura Firebase en `app.json` → `expo.extra` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).

Cómo usar el Navigator (opcional al inicio)
- Sustituye `App.tsx` por lo siguiente cuando tengas instaladas las dependencias:

  import React from 'react';
  import { AuthProvider } from './app/src/modules/auth/AuthProvider';
  import { AppNavigator } from './app/src/AppNavigator';
  import { ThemeProvider } from './app/src/theme';
  export default function App() {
    return (
      <ThemeProvider>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </ThemeProvider>
    );
  }

Estructura
- app/src/modules/auth: Provider y pantallas Login/Register.
- app/src/modules/onboarding: Goal/Level/Preference → guarda en `/users/{uid}/profile/profile`.
- app/src/modules/performance: tipos, servicios (CRUD + cache), screens y chart.
- app/src/modules/nutrition: generador simple de plan semanal por objetivo/nivel.
- app/src/modules/workouts: split 6 días según `mode` home|gym.
- app/src/shared: api Firebase, store Zustand, UI components, utils.
- app/src/theme: tema light/dark con react-native-paper.

Scripts útiles
- npm run start
- npm run android

Reglas Firestore (mínimas)
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}

Notas
- Para offline básico, `performance.service.ts` cachea hasta 90 registros recientes. Se puede extender a nutrición/entrenos.
- Añade índices si consultas por rango/orden.

Commits sugeridos
- chore(init): scaffold arquitectura por features
- feat(auth): provider y pantallas login/register
- feat(onboarding): goal/level/mode + guardado perfil
- feat(performance): CRUD + cache + charts
- feat(nutrition): generador plan semanal
- feat(workouts): split 6 días home|gym
- chore(lint): ESLint/Prettier

