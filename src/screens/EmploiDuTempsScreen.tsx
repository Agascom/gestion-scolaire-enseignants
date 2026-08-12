import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { api } from '../api/client';
import { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { CreneauEmploiDuTemps } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'EmploiDuTemps'>;

const JOURS_SEMAINE = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const INDEX_JOUR: Record<string, number> = {
  lundi: 0,
  mardi: 1,
  mercredi: 2,
  jeudi: 3,
  vendredi: 4,
  samedi: 5,
};

const EmploiDuTempsScreen = (_props: Props) => {
  const [creneaux, setCreneaux] = useState<CreneauEmploiDuTemps[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      const resultat = await api.emploiDuTemps();
      setCreneaux(resultat);
    } catch (e: unknown) {
      setErreur((e as { message?: string })?.message ?? 'Impossible de charger l\'emploi du temps.');
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const { cellules, plages } = useMemo(() => {
    const map = new Map<string, CreneauEmploiDuTemps>();
    for (const c of creneaux) {
      const jourIndex = INDEX_JOUR[c.jour];
      if (jourIndex === undefined) continue;
      map.set(`${jourIndex}|${c.heureDebut} - ${c.heureFin}`, c);
    }
    const listePlages = [...map.keys()]
      .map((k) => k.split('|')[1])
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => a.localeCompare(b));
    return { cellules: map, plages: listePlages };
  }, [creneaux]);

  const renderCellule = (jourIndex: number, plage: string) => {
    const creneau = cellules.get(`${jourIndex}|${plage}`);
    if (!creneau) {
      return (
        <View style={[styles.cellule, styles.celluleVide]} key={plage}>
          <Text style={styles.videText}>—</Text>
        </View>
      );
    }
    return (
      <View style={styles.cellule} key={plage}>
        <Text style={styles.celluleMatiere}>{creneau.matiere || '—'}</Text>
        <Text style={styles.celluleClasse}>{creneau.classe}</Text>
        {creneau.salle ? <Text style={styles.celluleSalle}>{creneau.salle}</Text> : null}
      </View>
    );
  };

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
    <ScrollView style={styles.flex} contentContainerStyle={styles.conteneur}>
      <Text style={styles.note}>
        Plages : {plages.join(' · ') || 'Aucun créneau'}
      </Text>

      <View style={styles.grille}>
        <View style={styles.ligne}>
          <View style={[styles.cellule, styles.celluleJour]}>
            <Text style={styles.jourText}>Heures</Text>
          </View>
          {JOURS_SEMAINE.map((j) => (
            <View style={[styles.cellule, styles.celluleJour]} key={j}>
              <Text style={styles.jourText}>{j}</Text>
            </View>
          ))}
        </View>

        {plages.map((plage) => (
          <View style={styles.ligne} key={plage}>
            <View style={[styles.cellule, styles.celluleHeure]}>
              <Text style={styles.heureText}>{plage}</Text>
            </View>
            {JOURS_SEMAINE.map((_, jourIndex) => renderCellule(jourIndex, plage))}
          </View>
        ))}
      </View>
    </ScrollView>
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
  conteneur: { padding: 16 },
  note: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 14,
  },
  grille: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  ligne: { flexDirection: 'row' },
  cellule: {
    flex: 1,
    minHeight: 56,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  celluleVide: { backgroundColor: colors.noteRowAlt },
  celluleJour: {
    backgroundColor: colors.primary,
    borderRightColor: colors.primaryDark,
    minHeight: 40,
  },
  jourText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  celluleHeure: { backgroundColor: colors.primaryLight },
  heureText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  celluleMatiere: { fontSize: 12, fontWeight: '700', color: colors.text, textAlign: 'center' },
  celluleClasse: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  celluleSalle: { fontSize: 9, color: colors.info, marginTop: 2 },
  videText: { fontSize: 12, color: colors.border },
});

export { EmploiDuTempsScreen };