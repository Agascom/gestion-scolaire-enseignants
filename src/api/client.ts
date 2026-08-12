// Client HTTP de l'application Enseignants.
// Authentification par token Bearer (Laravel Sanctum) persisté dans AsyncStorage.
// Les fonctions ci-dessous sont prêtes : elles ne sont appelées que lorsque le
// backend Laravel est disponible. Aujourd'hui, les écrans utilisent le mock
// (src/data/mock.ts) pour fonctionner sans serveur.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, STORAGE_KEYS } from '../config';
import {
  Absence,
  Classe,
  CreneauEmploiDuTemps,
  Eleve,
  Enseignant,
  Evaluation,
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

  if (res.status === 401) {
    await clearToken();
    throw new ApiError('Session expirée. Veuillez vous reconnecter.', 401);
  }
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.message ?? 'Erreur du serveur.';
    throw new ApiError(message, res.status);
  }
  return data as T;
}

/**
 * Énoncé des endpoints attendus côté Laravel.
 * Chaque requête doit embarquer `school_id` et `annee_id` (données isolées par école).
 */
export const api = {
  // POST /auth/login  { email, password } → { token, utilisateur }
  login: (email: string, password: string) =>
    apiRequest<{ token: string; utilisateur: Enseignant }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  // GET /enseignant/mes-classes  → { classes, affectations } (périmètre §4.6)
  mesClasses: () => apiRequest<{ classes: Classe[] }>('/enseignant/mes-classes'),

  // GET /classes/{id}/eleves  → effectifs de la classe
  effectifs: (classeId: string) =>
    apiRequest<{ eleves: Eleve[] }>(`/classes/${classeId}/eleves`),

  // POST /evaluations  { school_id, annee_id, classeId, matiereId, type, titre, date, noteSur }
  creerEvaluation: (evaluation: Omit<Evaluation, 'id' | 'statut'>) =>
    apiRequest<Evaluation>('/evaluations', { method: 'POST', body: evaluation }),

  // POST /notes  { evaluationId, notes: [{ eleveId, valeur, sur }] } — envoi groupé
  envoyerNotes: (evaluationId: string, notes: Array<{ eleveId: string; valeur: number; sur: number }>) =>
    apiRequest<void>('/notes', {
      method: 'POST',
      body: { evaluationId, notes },
    }),

  // GET /enseignant/emploi-du-temps → créneaux de l'enseignant
  emploiDuTemps: () =>
    apiRequest<{ creneaux: CreneauEmploiDuTemps[] }>('/enseignant/emploi-du-temps'),

  // GET /classes/{id}/absences?date=YYYY-MM-DD
  absences: (classeId: string, date: string) =>
    apiRequest<{ absences: Absence[] }>(`/classes/${classeId}/absences?date=${date}`),

  // POST /absences  { classeId, date, absences: [{ eleveId, statut, justifiee, motif }] }
  enregistrerAbsences: (payload: SaisieAbsencePayload) =>
    apiRequest<void>('/absences', { method: 'POST', body: payload }),
};