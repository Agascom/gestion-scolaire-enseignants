import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useLayoutEffect } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { mockClasses, mockEleves, mockMatieres } from '../data/mock';
import { RootStackParamList, useAuth } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { Matiere } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'MesClasses'>;

const matiereParId = new Map<string, Matiere>(mockMatieres.map((m) => [m.id, m]));

// TODO API : remplacer mockClasses/mockEleves par api.mesClasses() puis
// charger les effectifs via api.effectifs(classe.id) au moment opportun.
const ClassesPourAffichage = mockClasses.map((c) => ({
  classe: c,
  effectif: mockEleves.filter((e) => e.classeId === c.id).length,
  matieres: c.matieres.map((a) => ({
    affectation: a,
    matiere: matiereParId.get(a.matiereId),
  })),
}));

const MesClassesScreen = ({ navigation }: Props) => {
  const { enseignant, deconnecter } = useAuth();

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

  return (
    <View style={styles.flex}>
      <View style={styles.entete}>
        <Text style={styles.salutation}>
          {enseignant?.prenom} {enseignant?.nom}
        </Text>
        <Text style={styles.specialite}>{enseignant?.specialite} · Année 2025-2026</Text>
      </View>

      <FlatList
        data={ClassesPourAffichage}
        keyExtractor={(item) => item.classe.id}
        contentContainerStyle={styles.liste}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>Mes classes et matières</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <View style={styles.carteEntete}>
              <View style={styles.carteTitreBloc}>
                <Text style={styles.carteTitre}>{item.classe.libelle}</Text>
                <Text style={styles.carteSousTitre}>
                  {item.classe.salle} · {item.effectif} élèves
                </Text>
              </View>
              <TouchableOpacity
                style={styles.boutonEffectifs}
                onPress={() => navigation.navigate('Effectifs', { classeId: item.classe.id })}
              >
                <Text style={styles.boutonEffectifsText}>Effectifs →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.separateur} />

            {item.matieres.map(({ matiere, affectation }) => (
              <View key={affectation.matiereId} style={styles.ligneMatiere}>
                <View style={styles.matiereInfo}>
                  <Text style={styles.matiereNom}>{matiere?.nom ?? affectation.matiereId}</Text>
                  <Text style={styles.matiereCoef}>Coefficient {affectation.coefficient}</Text>
                </View>
                <TouchableOpacity
                  style={styles.boutonNotes}
                  onPress={() => openSaisieNotes(item.classe.id, affectation.matiereId)}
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
                onPress={() => navigation.navigate('Absences', { classeId: item.classe.id })}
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