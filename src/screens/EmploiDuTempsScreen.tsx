import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { JOURS_SEMAINE, PLAGES_HORAIRES, mockEmploiDuTemps, mockMatieres } from '../data/mock';
import { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'EmploiDuTemps'>;

const matiereParId = new Map(mockMatieres.map((m) => [m.id, m.abreviation]));

const EmploiDuTempsScreen = (_props: Props) => {
  // TODO API : remplacer mockEmploiDuTemps par api.emploiDuTemps().
  const cellules = useMemo(() => {
    const map = new Map<string, (typeof mockEmploiDuTemps)[number]>();
    for (const c of mockEmploiDuTemps) map.set(`${c.jour}|${c.plage}`, c);
    return map;
  }, []);

  const renderCellule = (jourIndex: number, plage: string) => {
    const creneau = cellules.get(`${jourIndex}|${plage}`);
    if (!creneau) {
      return (
        <View style={[styles.cellule, styles.celluleVide]} key={plage}>
          <Text style={styles.videText}>—</Text>
        </View>
      );
    }
    const abrev = matiereParId.get(creneau.matiereId ?? '');
    return (
      <View style={styles.cellule} key={plage}>
        <Text style={styles.celluleMatiere}>{abrev ?? creneau.matiereId}</Text>
        <Text style={styles.celluleClasse}>{creneau.classeId ?? ''}</Text>
        {creneau.salle ? <Text style={styles.celluleSalle}>{creneau.salle}</Text> : null}
      </View>
    );
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.conteneur}>
      <Text style={styles.note}>
        Plages : {PLAGES_HORAIRES.join(' · ')}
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

        {PLAGES_HORAIRES.map((plage) => (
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
  celluleMatiere: { fontSize: 12, fontWeight: '700', color: colors.text },
  celluleClasse: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  celluleSalle: { fontSize: 9, color: colors.info, marginTop: 2 },
  videText: { fontSize: 12, color: colors.border },
});

export { EmploiDuTempsScreen };