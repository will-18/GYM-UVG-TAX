import React from 'react';
import { View } from 'react-native';
import { TextInput, HelperText } from 'react-native-paper';
import { Button } from '../../../shared/ui/Button';
import { Text } from '../../../shared/ui/Text';
import { Screen } from '../../../shared/ui/Screen';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../shared/api/firebase';

export const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const onLogin = async () => {
    setError(null);
    if (!email || !password) return setError('Ingresa correo y contraseña');
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e: any) {
      setError(e?.message ?? 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text variant="headlineMedium">Bienvenido</Text>
      <Text variant="bodyMedium">Inicia sesión para continuar</Text>
      <View style={{ height: 16 }} />
      <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" label="Correo" />
      <View style={{ height: 8 }} />
      <TextInput value={password} onChangeText={setPassword} secureTextEntry label="Contraseña" />
      {!!error && <HelperText type="error">{error}</HelperText>}
      <View style={{ height: 16 }} />
      <Button loading={loading} onPress={onLogin}>Ingresar</Button>
      <View style={{ height: 12 }} />
      <Button mode="text" onPress={() => navigation.navigate('Register')}>Crear cuenta</Button>
    </Screen>
  );
};

