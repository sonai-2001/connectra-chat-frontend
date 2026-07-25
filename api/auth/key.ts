/**
 * TanStack Query keys for the Auth module.
 *
 * Centralised here so:
 * - No magic strings scattered across the codebase
 * - Easy to invalidate related queries from anywhere
 *
 * Convention: ["scope", "action"] as const
 */
export const AUTH_KEYS = {
  /** Used with useQuery to fetch the current logged-in user */
  ME: ["auth", "me"] as const,

  /** Used as mutationKey for the login mutation */
  LOGIN: ["auth", "login"] as const,

  /** Used as mutationKey for the register mutation */
  REGISTER: ["auth", "register"] as const,

  /** Used as mutationKey for the logout mutation */
  LOGOUT: ["auth", "logout"] as const,
} as const;
