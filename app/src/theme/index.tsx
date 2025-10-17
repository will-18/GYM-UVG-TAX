import React from 'react';
import { Provider as PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import light from './light';
import dark from './dark';
import { useAppStore } from '../shared/store';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mode = useAppStore((s) => s.theme);
  const theme =
    mode === 'dark'
      ? { ...MD3DarkTheme, colors: { ...MD3DarkTheme.colors, ...dark.colors } }
      : { ...MD3LightTheme, colors: { ...MD3LightTheme.colors, ...light.colors } };
  return <PaperProvider theme={theme}>{children}</PaperProvider>;
};
