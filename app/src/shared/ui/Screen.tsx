import React from 'react';
import { SafeAreaView, View, StyleSheet } from 'react-native';

type Props = {
  children: React.ReactNode;
  padding?: number;
};

export const Screen: React.FC<Props> = ({ children, padding = 16 }) => {
  return (
    <SafeAreaView style={styles.safe}> 
      <View style={[styles.container, { padding }]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
});

