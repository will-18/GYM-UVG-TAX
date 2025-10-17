import React from 'react';
import { AuthProvider } from './app/src/modules/auth/AuthProvider';
import { AppNavigator } from './app/src/AppNavigator';
import { ThemeProvider } from './app/src/theme';

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </AuthProvider>
  );
}
