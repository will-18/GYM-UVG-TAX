import React from 'react';
import { View } from 'react-native';
import { TextInput, HelperText } from 'react-native-paper';
import { Button } from '../../../shared/ui/Button';
import { Text } from '../../../shared/ui/Text';
import { Screen } from '../../../shared/ui/Screen';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, createInitialProfile } from '../../../shared/api/firebase';

export const RegisterScreen: React.FC = () => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const onRegister = async () => {
    setError(null);
    if (!email || !password) return setError('Ingresa correo y contraseña');
    try {
      setLoading(true);
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      // Upsert initial profile with email + createdAt (Timestamp)
      await createInitialProfile(cred.user.uid, email.trim());
    } catch (e: any) {
      setError(e?.message ?? 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text variant="headlineMedium">Crea tu cuenta</Text>
      <View style={{ height: 16 }} />
      <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" label="Correo" />
      <View style={{ height: 8 }} />
      <TextInput value={password} onChangeText={setPassword} secureTextEntry label="Contraseña" />
      {!!error && <HelperText type="error">{error}</HelperText>}
      <View style={{ height: 16 }} />
      <Button loading={loading} onPress={onRegister}>Crear cuenta</Button>
    </Screen>
  );
};
