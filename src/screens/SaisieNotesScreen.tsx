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
import { Classe, Eleve, EvaluationType } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SaisieNotes'>;

const TYPES_EVALUATION: { valeur: EvaluationType; libelle: string }[] = [
  { valeur: 'interrogation', libelle: 'Interrogation' },
  { valeur: 'devoir', libelle: 'Devoir' },
  { valeur: 'composition', libelle: 'Composition' },
  { valeur: 'examen', libelle: 'Examen' },
];

const NOTE_SUR = 20;

const SaisieNotesScreen = ({ route }: Props) => {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [classeId, setClasseId] = useState(route.params.classeId);
  const [matiereId, setMatiereId] = useState(route.params.matiereId);

  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [chargementClasses, setChargementClasses] = useState(true);
  const [chargementEleves, setChargementEleves] = useState(true);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);

  const [typeEval, setTypeEval] = useState<EvaluationType>('interrogation');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const charger = useCallback(async () => {
    setChargementClasses(true);
    setErreurChargement(null);
    try {
      const resultat = await api.mesClasses();
      setClasses(resultat);
      if (!resultat.some((c) => c.id === classeId) && resultat[0]) {
        setClasseId(resultat[0].id);
        const premiere = resultat[0].matieres[0];
        if (premiere) setMatiereId(premiere.id);
      }
    } catch (e: unknown) {
      setErreurChargement((e as { message?: string })?.message ?? 'Impossible de charger les classes.');
    } finally {
      setChargementClasses(false);
    }
  }, [classeId]);

  useEffect(() => {
    charger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let actif = true;
    setChargementEleves(true);
    setErreur(null);
    api
      .effectifs(classeId)
      .then((es) => {
        if (actif) {
          setEleves(es);
          setNotes({});
        }
      })
      .catch((e: unknown) => {
        if (actif) setErreur((e as { message?: string })?.message ?? 'Impossible de charger les élèves.');
      })
      .finally(() => {
        if (actif) setChargementEleves(false);
      });
    return () => {
      actif = false;
    };
  }, [classeId]);

  const matieresClasse = useMemo(() => {
    const classe = classes.find((c) => c.id === classeId);
    return classe?.matieres ?? [];
  }, [classes, classeId]);

  const matiereNom = useMemo(() => {
    for (const c of classes) {
      const trouvee = c.matieres.find((m) => m.id === matiereId);
      if (trouvee) return trouvee.libelle;
    }
    return matiereId;
  }, [classes, matiereId]);

  const changerClasse = (id: string) => {
    setClasseId(id);
    setSucces(null);
    setErreur(null);
    const nouvelleClasse = classes.find((c) => c.id === id);
    const premiere = nouvelleClasse?.matieres[0];
    if (premiere) setMatiereId(premiere.id);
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

    // Validation : chaque note saisie doit être un nombre entre 0 et NOTE_SUR.
    const notesValides: Array<{ eleveId: string; note: number }> = [];
    for (const eleve of eleves) {
      const saisie = notes[eleve.id]?.trim() ?? '';
      if (saisie === '') continue; // élève non noté : ignoré
      const valeur = Number(saisie.replace(',', '.'));
      if (Number.isNaN(valeur) || valeur < 0 || valeur > NOTE_SUR) {
        setErreur(
          `Note invalide pour ${eleve.prenom} ${eleve.nom} (0 à ${NOTE_SUR} attendu).`,
        );
        return;
      }
      notesValides.push({ eleveId: eleve.id, note: valeur });
    }

    if (notesValides.length === 0) {
      setErreur('Saisissez au moins une note avant d\'enregistrer.');
      return;
    }

    setEnCours(true);
    try {
      // POST /enseignant/evaluations puis POST /evaluations/{id}/notes.
      const evaluation = await api.creerEvaluation({
        classeId,
        matiereId,
        type: typeEval,
        libelle: `${TYPES_EVALUATION.find((t) => t.valeur === typeEval)?.libelle} — ${matiereNom}`,
        dateEvaluation: new Date().toISOString().slice(0, 10),
        noteSur: NOTE_SUR,
      });
      await api.envoyerNotes(
        evaluation.id,
        notesValides.map((n) => ({ eleveId: n.eleveId, note: n.note })),
      );
      setNotes({});
      setSucces(
        `${notesValides.length} note(s) sur ${NOTE_SUR} enregistrée(s) — ${typeEval}, ${matiereNom}.`,
      );
    } catch (e: unknown) {
      setErreur((e as { message?: string })?.message ?? 'Enregistrement impossible.');
    } finally {
      setEnCours(false);
    }
  };

  const renderEleve = ({ item, index }: { item: Eleve; index: number }) => (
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
        <Text style={styles.noteSur}>/{NOTE_SUR}</Text>
      </View>
    </View>
  );

  if (chargementClasses) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (erreurChargement) {
    return (
      <View style={styles.centre}>
        <Text style={styles.erreur}>{erreurChargement}</Text>
        <TouchableOpacity style={styles.boutonReessayer} onPress={charger}>
          <Text style={styles.boutonReessayerText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
            {classes.map((c) => (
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
                  setErreur(null);
                }}
              >
                <Text style={[styles.puceText, m.id === matiereId && styles.puceTextActive]}>
                  {m.abreviation || m.libelle}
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
            Notes des élèves (sur {NOTE_SUR})
          </Text>

          {chargementEleves ? (
            <View style={styles.centrePetit}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : null}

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
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  centrePetit: { paddingVertical: 12, alignItems: 'center' },
  erreur: { color: colors.danger, fontSize: 13, marginBottom: 8, textAlign: 'center' },
  succes: { color: colors.success, fontSize: 13, marginBottom: 8, textAlign: 'center' },
  boutonReessayer: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  boutonReessayerText: { color: colors.white, fontSize: 14, fontWeight: '600' },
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