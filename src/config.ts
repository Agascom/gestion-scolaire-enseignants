// Configuration centrale de l'application Enseignants.
// Chaque requête porte le school_id et l'annee_id courante (voir SPECIFICATIONS_FONCTIONNELLES.md).

// Base URL de l'API Laravel.
//  - Android émulateur : http://10.0.2.2:8000/api
//  - Appareil physique : http://<IP_LOCALE_PC>:8000/api
export const API_BASE_URL = 'http://10.0.2.2:8000/api';

export const STORAGE_KEYS = {
  token: 'enseignant_auth_token',
  utilisateur: 'enseignant_utilisateur',
} as const;

export const ANNEE_SCOLAIRE_COURANTE = '2025-2026';
export const SCHOOL_ID_DEMO = 1;