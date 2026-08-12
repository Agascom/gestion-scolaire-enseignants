// Client HTTP de l'application Enseignants (API Laravel v1, Sanctum Bearer).
// Toutes les réponses sont envelopées `{ success, data, message }` :
// le client déballe `data` et lève `ApiError` (message backend) si !success / HTTP !ok.
// Le mapping snake_case → camelCase est réalisé ici.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, STORAGE_KEYS } from '../config';
import {
  Absence,
  Classe,
  CreerEvaluationPayload,
  CreneauEmploiDuTemps,
  Eleve,
  Enseignant,
  Evaluation,
  EvaluationType,
  NoteSaisie,
  SaisieAbsencePayload,
} from '../types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// ---------- Gestion du token ----------

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEYS.token);
}

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.token, token);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.multiRemove([STORAGE_KEYS.token, STORAGE_KEYS.utilisateur]);
}

export async function getUtilisateur(): Promise<Enseignant | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.utilisateur);
  return raw ? (JSON.parse(raw) as Enseignant) : null;
}

export async function setUtilisateur(user: Enseignant): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.utilisateur, JSON.stringify(user));
}

// ---------- Requête générique ----------

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

interface EnveloppeReponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError('Impossible de joindre le serveur. Vérifiez votre connexion.', 0);
  }

  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => null);

  if (res.status === 401 && token) {
    await clearToken();
  }

  if (!res.ok) {
    const message =
      body?.message ??
      (res.status === 401 && token
        ? 'Session expirée. Veuillez vous reconnecter.'
        : 'Erreur du serveur.');
    throw new ApiError(message, res.status);
  }

  if (body && typeof body.success === 'boolean' && !body.success) {
    throw new ApiError(body.message ?? 'Erreur du serveur.', res.status);
  }

  return (body?.data ?? body) as T;
}

// ---------- Mappage snake_case → camelCase ----------

interface EnseignantBrut {
  id: number;
  nom: string;
  prenom: string;
  nom_complet?: string;
  specialite: string;
  email: string;
  telephone: string;
}

interface MatiereClasseBrut {
  id: number;
  libelle: string;
  abreviation: string;
  coefficient: number;
}

interface ClasseBrut {
  id: number;
  libelle: string;
  niveau: string;
  annee_scolaire: string | null;
  salle: string | null;
  effectif: number;
  matieres: MatiereClasseBrut[];
}

interface EleveBrut {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
}

interface MatiereBrut {
  id: number;
  libelle: string;
  abreviation: string;
  coefficient_par_defaut: number;
}

interface EvaluationBrut {
  id: number;
  type: EvaluationType;
  libelle: string;
  date_evaluation: string;
  note_sur: number;
  publiee: boolean;
  classe?: string | null;
  matiere?: MatiereBrut | null;
  trimestre?: string | null;
  notes_count?: number;
}

interface CreneauBrut {
  id: number;
  jour: string;
  heure_debut: string;
  heure_fin: string;
  classe: string | null;
  matiere: string | null;
  salle: string | null;
}

interface AbsenceBrut {
  eleve_id: number;
  nom_complet: string;
  date_absence: string;
  justifiee: boolean;
  motif: string | null;
}

interface LoginResponseBrut {
  token: string;
  token_type: string;
  user: {
    profil_enseignant?: EnseignantBrut;
  };
}

function mapEnseignant(brut: EnseignantBrut): Enseignant {
  return {
    id: String(brut.id),
    nom: brut.nom,
    prenom: brut.prenom,
    nomComplet: brut.nom_complet,
    specialite: brut.specialite,
    email: brut.email,
    telephone: brut.telephone,
  };
}

function mapClasse(brut: ClasseBrut): Classe {
  return {
    id: String(brut.id),
    libelle: brut.libelle,
    niveau: brut.niveau,
    anneeScolaire: brut.annee_scolaire ?? '',
    salle: brut.salle ?? '',
    effectif: brut.effectif,
    matieres: (brut.matieres ?? []).map((m) => ({
      id: String(m.id),
      libelle: m.libelle,
      abreviation: m.abreviation,
      coefficient: m.coefficient,
    })),
  };
}

function mapEleve(brut: EleveBrut): Eleve {
  return {
    id: String(brut.id),
    matricule: brut.matricule,
    nom: brut.nom,
    prenom: brut.prenom,
    sexe: brut.sexe,
  };
}

function mapEvaluation(brut: EvaluationBrut): Evaluation {
  return {
    id: String(brut.id),
    type: brut.type,
    libelle: brut.libelle,
    dateEvaluation: brut.date_evaluation,
    noteSur: brut.note_sur,
    publiee: brut.publiee,
    classe: brut.classe ?? undefined,
    matiere: brut.matiere
      ? {
          id: String(brut.matiere.id),
          libelle: brut.matiere.libelle,
          abreviation: brut.matiere.abreviation,
          coefficientParDefaut: brut.matiere.coefficient_par_defaut,
        }
      : undefined,
    trimestre: brut.trimestre ?? undefined,
    notesCount: brut.notes_count,
  };
}

function mapCreneau(brut: CreneauBrut): CreneauEmploiDuTemps {
  return {
    id: String(brut.id),
    jour: brut.jour,
    heureDebut: brut.heure_debut,
    heureFin: brut.heure_fin,
    classe: brut.classe ?? '',
    matiere: brut.matiere ?? '',
    salle: brut.salle ?? '',
  };
}

function mapAbsence(brut: AbsenceBrut): Absence {
  return {
    eleveId: String(brut.eleve_id),
    nomComplet: brut.nom_complet,
    dateAbsence: brut.date_absence,
    justifiee: brut.justifiee,
    motif: brut.motif ?? undefined,
  };
}

// ---------- Contrat client ----------

export interface LoginResultat {
  token: string;
  tokenType: 'Bearer';
  user: Enseignant;
}

/**
 * POST /auth/login { email, password } → data { token, token_type, user }.
 * Le `user` de login embarqué contient déjà `profil_enseignant` (rôle enseignant).
 */
export async function login(email: string, password: string): Promise<LoginResultat> {
  const brut = await apiRequest<LoginResponseBrut>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  const profil = brut.user?.profil_enseignant;
  if (!profil) {
    throw new ApiError('Aucun profil enseignant lié à ce compte.', 403);
  }
  return {
    token: brut.token,
    tokenType: 'Bearer',
    user: mapEnseignant(profil),
  };
}

export const api = {
  // GET /enseignant/me → profil de l'enseignant connecté.
  me: (): Promise<Enseignant> =>
    apiRequest<EnseignantBrut>('/enseignant/me').then(mapEnseignant),

  // GET /enseignant/mes-classes → tableau direct de classes.
  mesClasses: (): Promise<Classe[]> =>
    apiRequest<ClasseBrut[]>('/enseignant/mes-classes').then((l) => l.map(mapClasse)),

  // GET /enseignant/classes/{classeId}/eleves → tableau direct d'élèves.
  effectifs: (classeId: string): Promise<Eleve[]> =>
    apiRequest<EleveBrut[]>(`/enseignant/classes/${classeId}/eleves`).then((l) => l.map(mapEleve)),

  // GET /enseignant/evaluations → tableau direct d'évaluations.
  evaluations: (): Promise<Evaluation[]> =>
    apiRequest<EvaluationBrut[]>('/enseignant/evaluations').then((l) => l.map(mapEvaluation)),

  // POST /enseignant/evaluations { classe_id, matiere_id, type, libelle, date_evaluation, note_sur }.
  creerEvaluation: (payload: CreerEvaluationPayload): Promise<Evaluation> =>
    apiRequest<EvaluationBrut>('/enseignant/evaluations', {
      method: 'POST',
      body: {
        classe_id: Number(payload.classeId),
        matiere_id: Number(payload.matiereId),
        type: payload.type,
        libelle: payload.libelle,
        date_evaluation: payload.dateEvaluation,
        note_sur: payload.noteSur,
        ...(payload.trimestreId ? { trimestre_id: Number(payload.trimestreId) } : {}),
      },
    }).then(mapEvaluation),

  // POST /evaluations/{evaluationId}/notes { notes: [{ eleve_id, note, appreciation }] }.
  envoyerNotes: (evaluationId: string, notes: NoteSaisie[]): Promise<{ saisies: number }> =>
    apiRequest<{ saisies: number }>(`/evaluations/${evaluationId}/notes`, {
      method: 'POST',
      body: {
        notes: notes.map((n) => ({
          eleve_id: Number(n.eleveId),
          note: n.note,
          appreciation: n.appreciation ?? null,
        })),
      },
    }),

  // GET /enseignant/emploi-du-temps → tableau direct de créneaux.
  emploiDuTemps: (): Promise<CreneauEmploiDuTemps[]> =>
    apiRequest<CreneauBrut[]>('/enseignant/emploi-du-temps').then((l) => l.map(mapCreneau)),

  // GET /enseignant/absences?classe_id={id}&date={YYYY-MM-DD} → tableau direct d'absences.
  absences: (classeId: string, date: string): Promise<Absence[]> =>
    apiRequest<AbsenceBrut[]>(
      `/enseignant/absences?classe_id=${encodeURIComponent(classeId)}&date=${encodeURIComponent(date)}`,
    ).then((l) => l.map(mapAbsence)),

  // POST /enseignant/absences { classe_id, date, absences: [{ eleve_id, statut, justifiee, motif }] }.
  enregistrerAbsences: (payload: SaisieAbsencePayload): Promise<{ crees: number }> =>
    apiRequest<{ crees: number }>('/enseignant/absences', {
      method: 'POST',
      body: {
        classe_id: Number(payload.classeId),
        date: payload.date,
        absences: payload.absences.map((a) => ({
          eleve_id: Number(a.eleveId),
          statut: a.statut ?? 'absent',
          justifiee: a.justifiee,
          motif: a.motif ?? null,
        })),
      },
    }),
};