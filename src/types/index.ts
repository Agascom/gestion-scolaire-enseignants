// Types du domaine (conformes à la section 3/4 des spécifications Gabon).

export type EvaluationType =
  | 'interrogation'
  | 'devoir'
  | 'composition'
  | 'examen';

export type StatutEvaluation =
  | 'brouillon'
  | 'ouverte'
  | 'cloturee'
  | 'publiee';

export type StatutAbsence = 'present' | 'absent';

export interface Enseignant {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  specialite: string;
}

export interface Matiere {
  id: string;
  nom: string;
  abreviation: string;
}

// Affectation Matière ↔ Classe ↔ Enseignant (avec coefficient, §4.5 / §4.6).
export interface AffectationMatiere {
  classeId: string;
  matiereId: string;
  coefficient: number;
}

export interface Classe {
  id: string;
  libelle: string; // ex. "5ème A"
  niveau: string; // ex. "5ème"
  section: string; // ex. "A"
  anneeScolaire: string; // ex. "2025-2026"
  salle: string;
  matieres: AffectationMatiere[]; // matières que l'enseignant y enseigne
}

export interface Eleve {
  id: string;
  matricule: string; // format ECOLE-ANNEE-SEQ, ex. GES-2026-001
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
  dateNaissance: string;
  classeId: string;
}

export interface Evaluation {
  id: string;
  classeId: string;
  matiereId: string;
  type: EvaluationType;
  titre: string; // ex. "Interrogation 1 – Equations"
  date: string; // YYYY-MM-DD
  noteSur: number; // 20 par défaut dans le référentiel gabonais
  statut: StatutEvaluation;
}

export interface Note {
  id: string;
  evaluationId: string;
  eleveId: string;
  valeur: number; // note sur `noteSur` (20)
}

export interface CreneauEmploiDuTemps {
  id: string;
  jour: number; // 0 = Lundi … 5 = Samedi
  plage: string; // label de plage horaire, ex. "07:30 - 09:30"
  matiereId?: string;
  classeId?: string;
  salle?: string;
}

export interface Absence {
  eleveId: string;
  date: string; // YYYY-MM-DD
  statut: StatutAbsence;
  justifiee: boolean;
  motif?: string;
}

export interface SaisieAbsencePayload {
  classeId: string;
  date: string;
  absences: Absence[];
}