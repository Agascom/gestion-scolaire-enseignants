import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { api } from '../api/client';
import { mockAbsencesJour, mockEleves } from '../data/mock';
import { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { StatutAbsence } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Absences'>;

const ABSENTS_PAR_DEFAUT = new Map(mockAbsencesJour.map((a) => [a.eleveId, a]));

const AbsencesScreen = ({ route }: Props) => {
  const { classeId } = route.params;

  const eleves = useMemo(
    () => mockEleves.filter((e) => e.classeId === classeId),
    [classeId],
  );

  const dateDuJour = new Date().toISOString().slice(0, 10);

  const [statuts, setStatuts] = useState<Record<string, StatutAbsence>>(() => {
    const init: Record<string, StatutAbsence> = {};
    for (const e of eleves) {
      const defaut = ABSENTS_PAR_DEFAUT.get(e.id);
      init[e.id] = defaut?.statut ?? 'present';
    }
    return init;
  });
  const [justifies, setJustifies] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const e of eleves) init[e.id] = ABSENTS_PAR_DEFAUT.get(e.id)?.justifiee ?? false;
    return init;
  });
  const [motifs, setMotifs] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const e of eleves) init[e.id] = ABSENTS_PAR_DEFAUT.get(e.id)?.motif ?? '';
    return init;
  });
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const basculerStatut = (eleveId: string) => {
    setSucces(null);
    setStatuts((prev) => ({
      ...prev,
      [eleveId]: prev[eleveId] === 'absent' ? 'present' : 'absent',
    }));
  };

  const setJustifie = (eleveId: string) => {
    setJustifies((prev) => ({ ...prev, [eleveId]: !prev[eleveId] }));
  };

  const setMotif = (eleveId: string, texte: string) => {
    setMotifs((prev) => ({ ...prev, [eleveId]: texte }));
  };

  const enregistrer = async () => {
    setErreur(null);
    setSucces(null);

    const absences = eleves
      .filter((e) => statuts[e.id] === 'absent')
      .map((e) => ({
        eleveId: e.id,
        date: dateDuJour,
        statut: 'absent' as StatutAbsence,
        justifiee: justifies[e.id] ?? false,
        motif: (motifs[e.id] ?? '').trim() || undefined,
      }));

    if (absences.length === 0) {
      setSucces('Tous les élèves sont présents. Aucune absence à enregistrer.');
      return;
    }

    setEnCours(true);
    try {
      // Vrai backend : POST /absences. En cas d'absence du serveur, démo (mock).
      try {
        await api.enregistrerAbsences({ classeId, date: dateDuJour, absences });
      } catch (e: unknown) {
        const msg = (e as { message?: string })?.message ?? '';
        if (!/joindre le serveur|Network|fetch/i.test(msg)) throw e;
      }
      setSucces(`${absences.length} absence(s) enregistrée(s) — date : ${dateDuJour}`);
    } catch (e: unknown) {
      setErreur((e as { message?: string })?.message ?? 'Enregistrement impossible.');
    } finally {
      setEnCours(false);
    }
  };

  const renderEleve = ({ item, index }: { item: (typeof eleves)[number]; index: number }) => {
    const absent = statuts[item.id] === 'absent';
    return (
      <View style={[styles.carte, absent && styles.carteAbsent]}>
        <View style={styles.enteteLigne}>
          <View style={styles.info}>
            <Text style={styles.nom}>
              {item.prenom} {item.nom}
            </Text>
            <Text style={styles.matricule}>{item.matricule}</Text>
          </View>
          <View style={styles.bascules}>
            <TouchableOpacity
              style={[styles.bascule, !absent && styles.basculePresentActive]}
              onPress={() => basculerStatut(item.id)}
            >
              <Text style={[styles.basculeText, !absent && styles.basculeTextActive]}>
                Présent
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bascule, absent && styles.basculeAbsentActive]}
              onPress={() => basculerStatut(item.id)}
            >
              <Text style={[styles.basculeText, absent && styles.basculeTextActive]}>
                Absent
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {absent ? (
          <View style={styles.absenceDetail}>
            <TouchableOpacity style={styles.justification} onPress={() => setJustifie(item.id)}>
              <Text
                style={[
                  styles.justificationBouton,
                  (justifies[item.id] ?? false) && styles.justificationActive,
                ]}
              >
                {(justifies[item.id] ?? false) ? '✓ Justifiée' : 'Non justifiée'}
              </Text>
            </TouchableOpacity>
            {(justifies[item.id] ?? false) ? (
              <TextInput
                style={styles.motifInput}
                value={motifs[item.id] ?? ''}
                onChangeText={(t) => setMotif(item.id, t)}
                placeholder="Motif (ex. certificat médical)"
                placeholderTextColor={colors.textMuted}
              />
            ) : null}
          </View>
        ) : null}

        {index === eleves.length - 1 ? null : <View style={styles.separateur} />}
      </View>
    );
  };

  return (
    <View style={styles.flex}>
      <View style={styles.entete}>
        <Text style={styles.titre}>Appel du {dateDuJour}</Text>
        <Text style={styles.sousTitre}>
          Touchez "Absent" pour chaque élève concerné · {eleves.length} élèves
        </Text>
      </View>

      <FlatList
        data={eleves}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.liste}
        renderItem={renderEleve}
      />

      <View style={styles.pied}>
        {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
        {succes ? <Text style={styles.succes}>{succes}</Text> : null}
        <TouchableOpacity
          style={[styles.bouton, enCours && styles.boutonDesactive]}
          onPress={enregistrer}
          disabled={enCours}
          activeOpacity={0.85}
        >
          <Text style={styles.boutonText}>
            {enCours ? 'Enregistrement…' : 'Enregistrer les absences'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  entete: {
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titre: { fontSize: 17, fontWeight: '700', color: colors.text },
  sousTitre: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  liste: { padding: 16 },
  carte: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 8,
  },
  carteAbsent: { borderColor: colors.danger, backgroundColor: '#FFF6F6' },
  enteteLigne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  info: { flex: 1 },
  nom: { fontSize: 14, fontWeight: '600', color: colors.text },
  matricule: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  bascules: { flexDirection: 'row', gap: 8 },
  bascule: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  basculePresentActive: { backgroundColor: colors.success, borderColor: colors.success },
  basculeAbsentActive: { backgroundColor: colors.danger, borderColor: colors.danger },
  basculeText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  basculeTextActive: { color: colors.white },
  absenceDetail: { marginTop: 10 },
  justification: { alignSelf: 'flex-start' },
  justificationBouton: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    overflow: 'hidden',
  },
  justificationActive: { color: colors.primaryDark, borderColor: colors.primary, backgroundColor: colors.primaryLight },
  motifInput: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.text,
    backgroundColor: colors.white,
  },
  separateur: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginTop: 12,
  },
  pied: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  erreur: { color: colors.danger, fontSize: 13, marginBottom: 8 },
  succes: { color: colors.success, fontSize: 13, marginBottom: 8 },
  bouton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  boutonDesactive: { opacity: 0.6 },
  boutonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
});

export { AbsencesScreen };