// Types du domaine — formes camelCase mappées depuis les réponses API (snake_case)
// du backend Laravel (api/agascom.com/api/v1).

export type EvaluationType =
  | 'interrogation'
  | 'devoir'
  | 'composition'
  | 'examen';

export type StatutAbsence = 'present' | 'absent';

// Profil de l'enseignant connecté.
export interface Enseignant {
  id: string;
  nom: string;
  prenom: string;
  nomComplet?: string;
  specialite: string;
  email: string;
  telephone: string;
}

// Matière simple (référentiel ou embarqué dans une évaluation).
export interface Matiere {
  id: string;
  libelle: string;
  abreviation: string;
  coefficientParDefaut?: number;
}

// Matière enseignée dans une classe (affectation avec coefficient).
export interface MatiereClasse {
  id: string;
  libelle: string;
  abreviation: string;
  coefficient: number;
}

// Classe où l'enseignant intervient (mesClasses).
export interface Classe {
  id: string;
  libelle: string;
  niveau: string;
  anneeScolaire: string;
  salle: string;
  effectif: number;
  matieres: MatiereClasse[];
}

// Élève inscrit dans une classe (effectifs).
export interface Eleve {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
}

// Évaluation (interrogation, devoir, composition, examen).
export interface Evaluation {
  id: string;
  type: EvaluationType;
  libelle: string;
  dateEvaluation: string; // format d/m/Y renvoyé par l'API
  noteSur: number;
  publiee: boolean;
  classe?: string;
  matiere?: Matiere;
  trimestre?: string;
  notesCount?: number;
}

// Payload de création d'une évaluation (POST /enseignant/evaluations).
export interface CreerEvaluationPayload {
  classeId: string;
  matiereId: string;
  type: EvaluationType;
  libelle: string;
  dateEvaluation: string; // YYYY-MM-DD
  noteSur: number;
  trimestreId?: string;
}

// Ligne de note à envoyer (POST /evaluations/{id}/notes).
export interface NoteSaisie {
  eleveId: string;
  note: number;
  appreciation?: string;
}

// Créneau d'emploi du temps de l'enseignant.
export interface CreneauEmploiDuTemps {
  id: string;
  jour: string; // 'lundi' … 'samedi'
  heureDebut: string; // HH:MM
  heureFin: string; // HH:MM
  classe: string;
  matiere: string;
  salle: string;
}

// Absence d'un élève (GET /enseignant/absences).
export interface Absence {
  eleveId: string;
  nomComplet?: string;
  dateAbsence?: string; // format d/m/Y renvoyé par l'API
  justifiee: boolean;
  motif?: string;
  statut?: StatutAbsence;
}

// Payload d'enregistrement groupé des absences (POST /enseignant/absences).
export interface SaisieAbsencePayload {
  classeId: string;
  date: string; // YYYY-MM-DD
  absences: Absence[];
}