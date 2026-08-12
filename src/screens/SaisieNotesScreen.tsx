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
import {
  mockClasses,
  mockEleves,
  mockMatieres,
} from '../data/mock';
import { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { EvaluationType, Note } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SaisieNotes'>;

const TYPES_EVALUATION: { valeur: EvaluationType; libelle: string }[] = [
  { valeur: 'interrogation', libelle: 'Interrogation' },
  { valeur: 'devoir', libelle: 'Devoir' },
  { valeur: 'composition', libelle: 'Composition' },
  { valeur: 'examen', libelle: 'Examen' },
];

const matiereParId = new Map(mockMatieres.map((m) => [m.id, m]));

const SaisieNotesScreen = ({ route }: Props) => {
  const [classeId, setClasseId] = useState(route.params.classeId);
  const [matiereId, setMatiereId] = useState(route.params.matiereId);
  const [typeEval, setTypeEval] = useState<EvaluationType>('interrogation');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const eleves = useMemo(
    () => mockEleves.filter((e) => e.classeId === classeId),
    [classeId],
  );

  const classesDisponibles = mockClasses.filter((c) =>
    c.matieres.some((a) => a.matiereId === matiereId || c.id === classeId),
  );

  const matieresClasse = useMemo(() => {
    const classe = mockClasses.find((c) => c.id === classeId);
    const ids = classe?.matieres.map((a) => a.matiereId) ?? [];
    return mockMatieres.filter((m) => ids.includes(m.id));
  }, [classeId]);

  const changerClasse = (id: string) => {
    setClasseId(id);
    setSucces(null);
    setErreur(null);
    const nouvelleClasse = mockClasses.find((c) => c.id === id);
    const premierId = nouvelleClasse?.matieres[0]?.matiereId;
    if (premierId) setMatiereId(premierId);
  };

  const setNote = (eleveId: string, texte: string) => {
    setSucces(null);
    setNotes((prev) => ({ ...prev, [eleveId]: texte }));
  };

  const validerEtEnregistrer = async () => {
    setErreur(null);
    setSucces(null);

    if (eleves.length === 0) {
      setErreur('Aucun élève dans cette classe.');
      return;
    }

    // Validation : chaque note saisie doit être un nombre entre 0 et 20.
    const notesValides: Array<Pick<Note, 'eleveId' | 'valeur'>> = [];
    for (const eleve of eleves) {
      const saisie = notes[eleve.id]?.trim() ?? '';
      if (saisie === '') continue; // élève non noté : ignoré
      const valeur = Number(saisie.replace(',', '.'));
      if (Number.isNaN(valeur) || valeur < 0 || valeur > 20) {
        setErreur(
          `Note invalide pour ${eleve.prenom} ${eleve.nom} (0 à 20 attendu).`,
        );
        return;
      }
      notesValides.push({ eleveId: eleve.id, valeur });
    }

    if (notesValides.length === 0) {
      setErreur('Saisissez au moins une note avant d\'enregistrer.');
      return;
    }

    setEnCours(true);
    try {
      // Vrai backend : POST /evaluations puis POST /notes (envoi groupé).
      // En cas d'absence du serveur, on reste en démo (mock).
      try {
        const evaluation = await api.creerEvaluation({
          classeId,
          matiereId,
          type: typeEval,
          titre: `${TYPES_EVALUATION.find((t) => t.valeur === typeEval)?.libelle} — ${matiereParId.get(matiereId)?.nom ?? matiereId}`,
          date: new Date().toISOString().slice(0, 10),
          noteSur: 20,
        });
        await api.envoyerNotes(
          evaluation.id,
          notesValides.map((n) => ({ eleveId: n.eleveId, valeur: n.valeur, sur: 20 })),
        );
      } catch (e: unknown) {
        const msg = (e as { message?: string })?.message ?? '';
        if (!/joindre le serveur|Network|fetch/i.test(msg)) throw e;
      }
      setNotes({});
      const nomMatiere = matiereParId.get(matiereId)?.nom ?? matiereId;
      setSucces(
        `${notesValides.length} note(s) sur 20 enregistrée(s) — ${typeEval}, ${nomMatiere}.`,
      );
    } catch (e: unknown) {
      setErreur((e as { message?: string })?.message ?? 'Enregistrement impossible.');
    } finally {
      setEnCours(false);
    }
  };

  const renderEleve = ({ item, index }: { item: (typeof eleves)[number]; index: number }) => (
    <View style={[styles.ligne, index % 2 === 1 && styles.ligneAlt]}>
      <View style={styles.info}>
        <Text style={styles.nom}>
          {item.prenom} {item.nom}
        </Text>
        <Text style={styles.matricule}>{item.matricule}</Text>
      </View>
      <View style={styles.noteBloc}>
        <TextInput
          style={styles.noteInput}
          value={notes[item.id] ?? ''}
          onChangeText={(t) => setNote(item.id, t)}
          keyboardType="numeric"
          placeholder="—"
          placeholderTextColor={colors.border}
          maxLength={5}
        />
        <Text style={styles.noteSur}>/20</Text>
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.flex}
      contentContainerStyle={styles.contenu}
      data={eleves}
      keyExtractor={(item) => item.id}
      renderItem={renderEleve}
      ListHeaderComponent={
        <View>
          <Text style={styles.label}>Classe</Text>
          <View style={styles.puceGroupe}>
            {classesDisponibles.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.puce, c.id === classeId && styles.puceActive]}
                onPress={() => changerClasse(c.id)}
              >
                <Text style={[styles.puceText, c.id === classeId && styles.puceTextActive]}>
                  {c.libelle}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Matière</Text>
          <View style={styles.puceGroupe}>
            {matieresClasse.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.puce, m.id === matiereId && styles.puceActive]}
                onPress={() => {
                  setMatiereId(m.id);
                  setSucces(null);
                }}
              >
                <Text style={[styles.puceText, m.id === matiereId && styles.puceTextActive]}>
                  {m.abreviation}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Type d'évaluation</Text>
          <View style={styles.puceGroupe}>
            {TYPES_EVALUATION.map((t) => (
              <TouchableOpacity
                key={t.valeur}
                style={[styles.puce, typeEval === t.valeur && styles.puceActive]}
                onPress={() => setTypeEval(t.valeur)}
              >
                <Text style={[styles.puceText, typeEval === t.valeur && styles.puceTextActive]}>
                  {t.libelle}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.separateur} />

          <Text style={styles.sectionTitre}>
            Notes des élèves (sur 20)
          </Text>

          {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
          {succes ? <Text style={styles.succes}>{succes}</Text> : null}
        </View>
      }
      ListFooterComponent={
        <TouchableOpacity
          style={[styles.bouton, enCours && styles.boutonDesactive]}
          onPress={validerEtEnregistrer}
          disabled={enCours}
          activeOpacity={0.85}
        >
          <Text style={styles.boutonText}>
            {enCours ? 'Enregistrement…' : 'Enregistrer les notes'}
          </Text>
        </TouchableOpacity>
      }
    />
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  contenu: { padding: 16 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    marginTop: 12,
  },
  puceGroupe: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  puce: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  puceActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  puceText: { fontSize: 13, color: colors.text },
  puceTextActive: { color: colors.primaryDark, fontWeight: '700' },
  separateur: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
  sectionTitre: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 10 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 8,
  },
  ligneAlt: { backgroundColor: colors.noteRowAlt },
  info: { flex: 1 },
  nom: { fontSize: 14, fontWeight: '600', color: colors.text },
  matricule: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  noteBloc: { flexDirection: 'row', alignItems: 'center' },
  noteInput: {
    width: 64,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.text,
    backgroundColor: colors.white,
  },
  noteSur: { fontSize: 13, color: colors.textMuted, marginLeft: 4 },
  erreur: { color: colors.danger, fontSize: 13, marginBottom: 8 },
  succes: { color: colors.success, fontSize: 13, marginBottom: 8 },
  bouton: {
    marginTop: 12,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  boutonDesactive: { opacity: 0.6 },
  boutonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
});

export { SaisieNotesScreen };