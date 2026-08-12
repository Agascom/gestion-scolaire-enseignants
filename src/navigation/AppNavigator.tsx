import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { clearToken, getToken, getUtilisateur, setToken, setUtilisateur } from '../api/client';
import { AbsencesScreen } from '../screens/AbsencesScreen';
import { EffectifsScreen } from '../screens/EffectifsScreen';
import { EmploiDuTempsScreen } from '../screens/EmploiDuTempsScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MesClassesScreen } from '../screens/MesClassesScreen';
import { SaisieNotesScreen } from '../screens/SaisieNotesScreen';
import { colors } from '../theme/colors';
import { Enseignant } from '../types';

export type RootStackParamList = {
  Login: undefined;
  MesClasses: undefined;
  Effectifs: { classeId: string; libelle?: string };
  SaisieNotes: { classeId: string; matiereId: string };
  EmploiDuTemps: undefined;
  Absences: { classeId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.white,
  headerTitleStyle: { fontWeight: '700' as const },
  headerBackButtonDisplayMode: 'minimal' as const,
};

// ---------- Contexte d'authentification ----------

interface AuthContexte {
  enseignant: Enseignant | null;
  initialisationEnCours: boolean;
  connecter: (token: string, utilisateur: Enseignant) => Promise<void>;
  deconnecter: () => Promise<void>;
}

const AuthContext = createContext<AuthContexte | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [enseignant, setEnseignant] = useState<Enseignant | null>(null);
  const [initialisationEnCours, setInitialisationEnCours] = useState(true);

  // Restaure la session persistée dans AsyncStorage au démarrage.
  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const token = await getToken();
        const util = await getUtilisateur();
        if (actif && token && util) setEnseignant(util);
      } catch {
        // Stockage illisible : pas de session.
      } finally {
        if (actif) setInitialisationEnCours(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, []);

  const connecter = async (token: string, utilisateur: Enseignant) => {
    await setToken(token);
    await setUtilisateur(utilisateur);
    setEnseignant(utilisateur);
  };

  const deconnecter = async () => {
    await clearToken();
    setEnseignant(null);
  };

  return (
    <AuthContext.Provider value={{ enseignant, initialisationEnCours, connecter, deconnecter }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContexte {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans un AuthProvider.');
  return ctx;
}

// ---------- Navigation ----------

export function AppNavigator() {
  const { enseignant, initialisationEnCours } = useAuth();

  if (initialisationEnCours) {
    return (
      <View style={styles.chargement}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {enseignant ? (
        <>
          <Stack.Screen
            name="MesClasses"
            component={MesClassesScreen}
            options={{ title: 'Mes classes', headerBackVisible: false }}
          />
          <Stack.Screen name="Effectifs" component={EffectifsScreen} options={{ title: 'Effectifs' }} />
          <Stack.Screen name="SaisieNotes" component={SaisieNotesScreen} options={{ title: 'Saisie des notes' }} />
          <Stack.Screen name="EmploiDuTemps" component={EmploiDuTempsScreen} options={{ title: 'Emploi du temps' }} />
          <Stack.Screen name="Absences" component={AbsencesScreen} options={{ title: 'Absences' }} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  chargement: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});