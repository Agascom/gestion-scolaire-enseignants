import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { api } from '../api/client';
import { RootStackParamList, useAuth } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { Classe } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'MesClasses'>;

const MesClassesScreen = ({ navigation }: Props) => {
  const { enseignant, deconnecter } = useAuth();

  const [classes, setClasses] = useState<Classe[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      const resultat = await api.mesClasses();
      setClasses(resultat);
    } catch (e: unknown) {
      setErreur((e as { message?: string })?.message ?? 'Impossible de charger vos classes.');
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  // Bouton de déconnexion dans le header.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={deconnecter} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={{ color: colors.white, fontSize: 14, fontWeight: '600' }}>Déconnexion</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, deconnecter]);

  const openSaisieNotes = (classeId: string, matiereId: string) =>
    navigation.navigate('SaisieNotes', { classeId, matiereId });

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.erreur}>{erreur}</Text>
        <TouchableOpacity style={styles.boutonReessayer} onPress={charger}>
          <Text style={styles.boutonReessayerText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <View style={styles.entete}>
        <Text style={styles.salutation}>
          {enseignant?.prenom} {enseignant?.nom}
        </Text>
        <Text style={styles.specialite}>{enseignant?.specialite}</Text>
      </View>

      <FlatList
        data={classes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.liste}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>Mes classes et matières</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <View style={styles.carteEntete}>
              <View style={styles.carteTitreBloc}>
                <Text style={styles.carteTitre}>{item.libelle}</Text>
                <Text style={styles.carteSousTitre}>
                  {item.salle ? `${item.salle} · ` : ''}
                  {item.effectif} élèves
                </Text>
              </View>
              <TouchableOpacity
                style={styles.boutonEffectifs}
                onPress={() =>
                  navigation.navigate('Effectifs', { classeId: item.id, libelle: item.libelle })
                }
              >
                <Text style={styles.boutonEffectifsText}>Effectifs →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.separateur} />

            {item.matieres.map((matiere) => (
              <View key={matiere.id} style={styles.ligneMatiere}>
                <View style={styles.matiereInfo}>
                  <Text style={styles.matiereNom}>{matiere.libelle}</Text>
                  <Text style={styles.matiereCoef}>Coefficient {matiere.coefficient}</Text>
                </View>
                <TouchableOpacity
                  style={styles.boutonNotes}
                  onPress={() => openSaisieNotes(item.id, matiere.id)}
                >
                  <Text style={styles.boutonNotesText}>Saisie notes</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View style={styles.separateur} />

            <View style={styles.raccourcis}>
              <TouchableOpacity
                style={styles.raccourci}
                onPress={() => navigation.navigate('EmploiDuTemps')}
              >
                <Text style={styles.raccourciText}>Emploi du temps</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.raccourci}
                onPress={() => navigation.navigate('Absences', { classeId: item.id })}
              >
                <Text style={styles.raccourciText}>Absences</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  erreur: { color: colors.danger, fontSize: 14, textAlign: 'center', marginBottom: 16 },
  boutonReessayer: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  boutonReessayerText: { color: colors.white, fontSize: 14, fontWeight: '600' },
  entete: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  salutation: { color: colors.white, fontSize: 18, fontWeight: '700' },
  specialite: { color: colors.primaryLight, fontSize: 12, marginTop: 2 },
  liste: { padding: 16 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  carte: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 14,
  },
  carteEntete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  carteTitreBloc: { flex: 1 },
  carteTitre: { fontSize: 17, fontWeight: '700', color: colors.text },
  carteSousTitre: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  boutonEffectifs: {
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  boutonEffectifsText: { color: colors.primaryDark, fontSize: 13, fontWeight: '600' },
  separateur: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  ligneMatiere: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  matiereInfo: { flex: 1 },
  matiereNom: { fontSize: 14, color: colors.text, fontWeight: '600' },
  matiereCoef: { fontSize: 12, color: colors.textMuted },
  boutonNotes: {
    backgroundColor: colors.secondary,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  boutonNotesText: { color: colors.text, fontSize: 13, fontWeight: '700' },
  raccourcis: { flexDirection: 'row', gap: 10 },
  raccourci: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  raccourciText: { color: colors.primaryDark, fontSize: 13, fontWeight: '600' },
});

export { MesClassesScreen };