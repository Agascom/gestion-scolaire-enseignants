// Données de démonstration (mock) pour l'application sans backend.
// Noms et matricules fictifs conformes au contexte gabonais.
// À remplacer progressivement par les appels API définis dans src/api/client.ts.

import {
  Absence,
  Classe,
  CreneauEmploiDuTemps,
  Eleve,
  Enseignant,
  Evaluation,
  Matiere,
  Note,
} from '../types';

export const mockEnseignant: Enseignant = {
  id: 'ENS-001',
  nom: 'ONDO',
  prenom: 'Jean-Baptiste',
  email: 'jb.ondo@complexe-scolaire.ga',
  telephone: '+241 74 12 34 56',
  specialite: 'Mathématiques / Physique-Chimie',
};

export const mockMatieres: Matiere[] = [
  { id: 'MAT-MATH', nom: 'Mathématiques', abreviation: 'MATH' },
  { id: 'MAT-PC', nom: 'Physique-Chimie', abreviation: 'PCT' },
  { id: 'MAT-SVT', nom: 'SVT', abreviation: 'SVT' },
  { id: 'MAT-FRE', nom: 'Français', abreviation: 'FRA' },
  { id: 'MAT-ANG', nom: 'Anglais', abreviation: 'ANG' },
  { id: 'MAT-HG', nom: 'Histoire-Géographie', abreviation: 'HG' },
];

export const mockClasses: Classe[] = [
  {
    id: 'CL-5A',
    libelle: '5ème A',
    niveau: '5ème',
    section: 'A',
    anneeScolaire: '2025-2026',
    salle: 'Salle 12',
    matieres: [
      { classeId: 'CL-5A', matiereId: 'MAT-MATH', coefficient: 5 },
      { classeId: 'CL-5A', matiereId: 'MAT-PC', coefficient: 3 },
    ],
  },
  {
    id: 'CL-4B',
    libelle: '4ème B',
    niveau: '4ème',
    section: 'B',
    anneeScolaire: '2025-2026',
    salle: 'Salle 08',
    matieres: [
      { classeId: 'CL-4B', matiereId: 'MAT-MATH', coefficient: 5 },
      { classeId: 'CL-4B', matiereId: 'MAT-PC', coefficient: 3 },
    ],
  },
  {
    id: 'CL-TD',
    libelle: 'Terminale D',
    niveau: 'Terminale',
    section: 'D',
    anneeScolaire: '2025-2026',
    salle: 'Amphi B',
    matieres: [
      { classeId: 'CL-TD', matiereId: 'MAT-MATH', coefficient: 6 },
      { classeId: 'CL-TD', matiereId: 'MAT-PC', coefficient: 6 },
    ],
  },
];

export const mockEleves: Eleve[] = [
  // 5ème A
  { id: 'EL-101', matricule: 'GES-2026-001', nom: 'MBA', prenom: 'Cynthia', sexe: 'F', dateNaissance: '2012-03-14', classeId: 'CL-5A' },
  { id: 'EL-102', matricule: 'GES-2026-002', nom: 'NGOUA', prenom: 'Franck', sexe: 'M', dateNaissance: '2012-06-22', classeId: 'CL-5A' },
  { id: 'EL-103', matricule: 'GES-2026-003', nom: 'BEGANDE', prenom: 'Marie', sexe: 'F', dateNaissance: '2011-11-02', classeId: 'CL-5A' },
  { id: 'EL-104', matricule: 'GES-2026-004', nom: 'OBIANG', prenom: 'Steve', sexe: 'M', dateNaissance: '2012-01-30', classeId: 'CL-5A' },
  { id: 'EL-105', matricule: 'GES-2026-005', nom: 'ASSOUME', prenom: 'Léa', sexe: 'F', dateNaissance: '2012-09-17', classeId: 'CL-5A' },
  { id: 'EL-106', matricule: 'GES-2026-006', nom: 'MBADINGA', prenom: 'Rodrigue', sexe: 'M', dateNaissance: '2011-12-08', classeId: 'CL-5A' },
  { id: 'EL-107', matricule: 'GES-2026-007', nom: 'MINTONGON', prenom: 'Anna', sexe: 'F', dateNaissance: '2012-04-25', classeId: 'CL-5A' },
  // 4ème B
  { id: 'EL-201', matricule: 'GES-2026-008', nom: 'TOMI', prenom: 'Junior', sexe: 'M', dateNaissance: '2011-05-11', classeId: 'CL-4B' },
  { id: 'EL-202', matricule: 'GES-2026-009', nom: 'NKOGHE', prenom: 'Sarah', sexe: 'F', dateNaissance: '2010-10-19', classeId: 'CL-4B' },
  { id: 'EL-203', matricule: 'GES-2026-010', nom: 'MEZUI', prenom: 'Brice', sexe: 'M', dateNaissance: '2011-02-27', classeId: 'CL-4B' },
  { id: 'EL-204', matricule: 'GES-2026-011', nom: 'AYA', prenom: 'Vanessa', sexe: 'F', dateNaissance: '2011-08-03', classeId: 'CL-4B' },
  { id: 'EL-205', matricule: 'GES-2026-012', nom: 'NZAOU', prenom: 'Landry', sexe: 'M', dateNaissance: '2010-12-14', classeId: 'CL-4B' },
  { id: 'EL-206', matricule: 'GES-2026-013', nom: 'OBAME', prenom: 'Divine', sexe: 'F', dateNaissance: '2011-07-21', classeId: 'CL-4B' },
  // Terminale D
  { id: 'EL-301', matricule: 'GES-2026-014', nom: 'MOUKAGNI', prenom: 'Élie', sexe: 'M', dateNaissance: '2007-01-09', classeId: 'CL-TD' },
  { id: 'EL-302', matricule: 'GES-2026-015', nom: 'OLIVIER', prenom: 'Grace', sexe: 'F', dateNaissance: '2007-04-16', classeId: 'CL-TD' },
  { id: 'EL-303', matricule: 'GES-2026-016', nom: 'BONGO', prenom: 'Thierry', sexe: 'M', dateNaissance: '2006-09-26', classeId: 'CL-TD' },
  { id: 'EL-304', matricule: 'GES-2026-017', nom: 'MANDJOU', prenom: 'Estelle', sexe: 'F', dateNaissance: '2007-03-30', classeId: 'CL-TD' },
  { id: 'EL-305', matricule: 'GES-2026-018', nom: 'AKOUE', prenom: 'Samuel', sexe: 'M', dateNaissance: '2006-11-11', classeId: 'CL-TD' },
  { id: 'EL-306', matricule: 'GES-2026-019', nom: 'NGOUELE', prenom: 'Lauriane', sexe: 'F', dateNaissance: '2007-05-20', classeId: 'CL-TD' },
];

export const mockEvaluations: Evaluation[] = [
  {
    id: 'EV-1',
    classeId: 'CL-5A',
    matiereId: 'MAT-MATH',
    type: 'interrogation',
    titre: 'Interrogation — Calculs d\'aires',
    date: '2026-01-19',
    noteSur: 20,
    statut: 'ouverte',
  },
  {
    id: 'EV-2',
    classeId: 'CL-5A',
    matiereId: 'MAT-PC',
    type: 'devoir',
    titre: 'Devoir 1 — Les états de la matière',
    date: '2026-01-26',
    noteSur: 20,
    statut: 'ouverte',
  },
  {
    id: 'EV-3',
    classeId: 'CL-4B',
    matiereId: 'MAT-MATH',
    type: 'composition',
    titre: 'Composition trimestrielle',
    date: '2026-02-09',
    noteSur: 20,
    statut: 'ouverte',
  },
];

export const mockNotes: Note[] = [
  { id: 'N-1', evaluationId: 'EV-1', eleveId: 'EL-101', valeur: 16.5 },
  { id: 'N-2', evaluationId: 'EV-1', eleveId: 'EL-102', valeur: 11 },
  { id: 'N-3', evaluationId: 'EV-1', eleveId: 'EL-103', valeur: 18 },
  { id: 'N-4', evaluationId: 'EV-1', eleveId: 'EL-104', valeur: 8.5 },
  { id: 'N-5', evaluationId: 'EV-1', eleveId: 'EL-105', valeur: 12 },
];

// Creneaux de l'emploi du temps personnel de l'enseignant (jour×plage).
export const mockEmploiDuTemps: CreneauEmploiDuTemps[] = [
  { id: 'EDT-1', jour: 0, plage: '07:30 - 09:30', matiereId: 'MAT-MATH', classeId: 'CL-5A', salle: 'Salle 12' },
  { id: 'EDT-2', jour: 0, plage: '09:30 - 11:30', matiereId: 'MAT-PC', classeId: 'CL-5A', salle: 'Salle 12' },
  { id: 'EDT-3', jour: 0, plage: '14:00 - 16:00', matiereId: 'MAT-PC', classeId: 'CL-4B', salle: 'Labo 1' },

  { id: 'EDT-4', jour: 1, plage: '07:30 - 09:30', matiereId: 'MAT-MATH', classeId: 'CL-4B', salle: 'Salle 08' },
  { id: 'EDT-5', jour: 1, plage: '09:30 - 11:30', matiereId: 'MAT-MATH', classeId: 'CL-TD', salle: 'Amphi B' },

  { id: 'EDT-6', jour: 2, plage: '07:30 - 09:30', matiereId: 'MAT-MATH', classeId: 'CL-5A', salle: 'Salle 12' },
  { id: 'EDT-7', jour: 2, plage: '11:30 - 13:00', matiereId: 'MAT-PC', classeId: 'CL-TD', salle: 'Labo 1' },

  { id: 'EDT-8', jour: 3, plage: '07:30 - 09:30', matiereId: 'MAT-PC', classeId: 'CL-4B', salle: 'Salle 08' },
  { id: 'EDT-9', jour: 3, plage: '09:30 - 11:30', matiereId: 'MAT-MATH', classeId: 'CL-TD', salle: 'Amphi B' },

  { id: 'EDT-10', jour: 4, plage: '07:30 - 09:30', matiereId: 'MAT-MATH', classeId: 'CL-4B', salle: 'Salle 08' },
  { id: 'EDT-11', jour: 4, plage: '11:30 - 13:00', matiereId: 'MAT-PC', classeId: 'CL-5A', salle: 'Labo 1' },

  { id: 'EDT-12', jour: 5, plage: '07:30 - 09:30', matiereId: 'MAT-MATH', classeId: 'CL-TD', salle: 'Amphi B' },
];

// Absences par défaut de la journée en cours (exemple, classe 5ème A).
export const mockAbsencesJour: Absence[] = [
  { eleveId: 'EL-102', date: '2026-01-12', statut: 'absent', justifiee: true, motif: 'Certificat médical' },
  { eleveId: 'EL-106', date: '2026-01-12', statut: 'absent', justifiee: false },
];

export const JOURS_SEMAINE = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
export const PLAGES_HORAIRES = ['07:30 - 09:30', '09:30 - 11:30', '11:30 - 13:00', '14:00 - 16:00'];