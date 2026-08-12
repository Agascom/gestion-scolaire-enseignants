import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { api } from '../api/client';
import { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { Absence, Eleve, StatutAbsence } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Absences'>;

const dateDuJour = () => new Date().toISOString().slice(0, 10);

const AbsencesScreen = ({ route }: Props) => {
  const { classeId } = route.params;

  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [absencesExistantes, setAbsencesExistantes] = useState<Absence[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);

  const [statuts, setStatuts] = useState<Record<string, StatutAbsence>>({});
  const [justifies, setJustifies] = useState<Record<string, boolean>>({});
  const [motifs, setMotifs] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const date = useMemo(() => dateDuJour(), []);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreurChargement(null);
    try {
      // Créneaux déjà inscrits pour la date = élèves absents ; le reste = présents.
      const [listeEleves, listeAbsences] = await Promise.all([
        api.effectifs(classeId),
        api.absences(classeId, date),
      ]);
      setEleves(listeEleves);
      setAbsencesExistantes(listeAbsences);

      const absentParEleve = new Map(listeAbsences.map((a) => [a.eleveId, a]));
      const initStatuts: Record<string, StatutAbsence> = {};
      const initJustifies: Record<string, boolean> = {};
      const initMotifs: Record<string, string> = {};
      for (const e of listeEleves) {
        const abs = absentParEleve.get(e.id);
        initStatuts[e.id] = abs ? 'absent' : 'present';
        initJustifies[e.id] = abs?.justifiee ?? false;
        initMotifs[e.id] = abs?.motif ?? '';
      }
      setStatuts(initStatuts);
      setJustifies(initJustifies);
      setMotifs(initMotifs);
    } catch (e: unknown) {
      setErreurChargement((e as { message?: string })?.message ?? 'Impossible de charger l\'appel.');
    } finally {
      setChargement(false);
    }
  }, [classeId, date]);

  useEffect(() => {
    charger();
  }, [charger]);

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
        date,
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
      // POST /enseignant/absences { classe_id, date, absences: [...] }.
      const resultat = await api.enregistrerAbsences({ classeId, date, absences });
      setSucces(`${resultat.crees} absence(s) enregistrée(s) — date : ${date}`);
      setAbsencesExistantes(absences.map((a) => ({ eleveId: a.eleveId, justifiee: a.justifiee, motif: a.motif })));
    } catch (e: unknown) {
      setErreur((e as { message?: string })?.message ?? 'Enregistrement impossible.');
    } finally {
      setEnCours(false);
    }
  };

  const renderEleve = ({ item, index }: { item: Eleve; index: number }) => {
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
        <Text style={styles.titre}>Appel du {date}</Text>
        <Text style={styles.sousTitre}>
          Touchez "Absent" pour chaque élève concerné · {eleves.length} élèves
        </Text>
      </View>

      {chargement ? (
        <View style={styles.centre}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : erreurChargement ? (
        <View style={styles.centre}>
          <Text style={styles.erreur}>{erreurChargement}</Text>
          <TouchableOpacity style={styles.boutonReessayer} onPress={charger}>
            <Text style={styles.boutonReessayerText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={eleves}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.liste}
          renderItem={renderEleve}
        />
      )}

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
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  erreur: { color: colors.danger, fontSize: 14, textAlign: 'center', marginBottom: 16 },
  succes: { color: colors.success, fontSize: 13, marginBottom: 8 },
  boutonReessayer: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  boutonReessayerText: { color: colors.white, fontSize: 14, fontWeight: '600' },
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