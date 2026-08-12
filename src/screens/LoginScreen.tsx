import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { login } from '../api/client';
import { RootStackParamList, useAuth } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const LoginScreen = ({ navigation }: Props) => {
  const { connecter } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const handleConnexion = async () => {
    if (!email.trim() || !password.trim()) {
      setErreur('Veuillez renseigner votre identifiant et votre mot de passe.');
      return;
    }
    setEnCours(true);
    setErreur(null);
    try {
      // POST /auth/login → { token, token_type, user.profil_enseignant }.
      const reponse = await login(email.trim(), password);
      await connecter(reponse.token, reponse.user);
      // La garde d'auth dans AppNavigator bascule vers « Mes classes ».
      navigation.replace('MesClasses');
    } catch (e: unknown) {
      setErreur((e as { message?: string })?.message ?? 'Connexion impossible.');
    } finally {
      setEnCours(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}>
          <Text style={styles.logoText}>CS</Text>
        </View>
        <Text style={styles.title}>Complexe Scolaire — Libreville</Text>
        <Text style={styles.subtitle}>Espace Enseignants</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Identifiant (e-mail)</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="ex. jb.ondo@complexe-scolaire.ga"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
          />

          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
          />

          {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}

          <TouchableOpacity
            style={[styles.bouton, enCours && styles.boutonDesactive]}
            onPress={handleConnexion}
            disabled={enCours}
            activeOpacity={0.85}
          >
            <Text style={styles.boutonText}>{enCours ? 'Connexion…' : 'Se connecter'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoText: {
    color: colors.secondary,
    fontSize: 30,
    fontWeight: '800',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 28,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.white,
  },
  erreur: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 10,
  },
  bouton: {
    marginTop: 20,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  boutonDesactive: { opacity: 0.6 },
  boutonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export { LoginScreen };