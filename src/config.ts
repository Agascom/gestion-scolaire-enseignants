// Configuration centrale de l'application Enseignants.
// L'isolation multi-écoles est assurée automatiquement par le token Sanctum (tenancy).
// La base URL pointe sur la versionnée de l'API publique.

// Base URL de l'API Laravel (production, version v1).
export const API_BASE_URL = 'https://api.agascom.com/api/v1';

export const STORAGE_KEYS = {
  token: 'enseignant_auth_token',
  utilisateur: 'enseignant_utilisateur',
} as const;