# App Enseignants — Gestion Scolaire

Application mobile Expo / React Native / TypeScript destinée aux enseignants du
Complexe Scolaire de Libreville. Les écrans fonctionnent sans serveur grâce à des
données de démonstration (`src/data/mock.ts`) ; les appels vers l'API Laravel sont
préparés dans `src/api/client.ts`.

## Commandes

```bash
npm install       # installe les dépendances
npm run start     # démarre Expo (QR code / dev server)
```

Autres commandes disponibles : `npm run android`, `npm run ios`, `npm run web`.

Vérification TypeScript :

```bash
npx tsc --noEmit
```

## Base URL de l'API

Configurez l'adresse du backend Laravel dans `src/config.ts` :

```ts
export const API_BASE_URL = 'http://10.0.2.2:8000/api'; // émulateur Android
// Sur appareil physique : http://<IP_LOCALE_PC>:8000/api
```

Chaque requête doit embarquer `school_id` et `annee_id` (données isolées par école).
Authentification par token Bearer (Laravel Sanctum), persisté dans AsyncStorage.

## Structure des dossiers

```
app-enseignants/
├── App.tsx                     # point d'entrée : SafeAreaProvider + AuthProvider + NavigationContainer
├── index.ts                    # enregistrement de l'application Expo
├── src/
│   ├── api/
│   │   └── client.ts           # client HTTP (token, fetch, endpoints Laravel commentés)
│   ├── config.ts               # API_BASE_URL, clés de stockage, année scolaire courante
│   ├── data/
│   │   └── mock.ts             # données de démonstration (enseignant, classes, élèves, notes, EDT, absences)
│   ├── navigation/
│   │   └── AppNavigator.tsx    # AuthProvider (contexte), RootStackParamList, Stack.Navigator
│   ├── screens/
│   │   ├── LoginScreen.tsx                     # connexion (mock si serveur indisponible)
│   │   ├── MesClassesScreen.tsx                # classe + matières + effectifs + accès EDT / absences
│   │   ├── EffectifsScreen.tsx                 # liste des élèves de la classe (+ lien absences)
│   │   ├── SaisieNotesScreen.tsx               # classe / matière / type + notes /20 + validation
│   │   ├── EmploiDuTempsScreen.tsx             # grille hebdomadaire des créneaux
│   │   └── AbsencesScreen.tsx                  # appel élèves présent/absent + justification + motif
│   ├── theme/
│   │   └── colors.ts           # palette (vert/jaune inspirés du drapeau gabonais)
│   └── types/
│       └── index.ts            # types du domaine (Classe, Eleve, Note, Evaluation, Absence, …)
```

## Écrans

| Écran                | Rôle                                                          | État actuel      |
| -------------------- | ------------------------------------------------------------- | ---------------- |
| Login                | Authentification de l'enseignant                              | Mock / API       |
| Mes Classes          | Affectations classe ↔ matière, effectifs, raccourcis          | Mock             |
| Effectifs            | Effectifs d'une classe                                        | Mock             |
| Saisie des notes     | Notes /20 par élève (validation 0–20, Enregistrer)            | Mock / API       |
| Emploi du temps      | Créneaux hebdomadaires de l'enseignant                        | Mock             |
| Absences             | Appel présent/absent, justification, motif                    | Mock / API       |

## Endpoints Laravel à brancher (`src/api/client.ts`)

- `POST /auth/login` → `{ token, utilisateur }`
- `GET /enseignant/mes-classes` → `{ classes, affectations }`
- `GET /classes/{id}/eleves` → `{ eleves }`
- `POST /evaluations` → création d'une évaluation
- `POST /notes` → envoi groupé des notes
- `GET /enseignant/emploi-du-temps` → `{ creneaux }`
- `GET /classes/{id}/absences?date=YYYY-MM-DD` → `{ absences }`
- `POST /absences` → enregistrement des absences

## Mode démo

Saisissez n'importe quel identifiant / mot de passe non vide sur l'écran de
connexion : l'application bascule automatiquement sur les données mock lorsque le
serveur n'est pas joignable.