// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface CompleteRegistrationInput {
  firstName: string;
  lastName: string;
  registrationType: "parent" | "ecd-manager";
}
export interface CompleteRegistrationOutput {
  firstName: string;
  lastName: string;
  registrationType: string;
}
/** Creates the signed-in person's profile; keeps an existing one unchanged. */
export function completeRegistration(input: CompleteRegistrationInput): Promise<CompleteRegistrationOutput> {
  return api.post<CompleteRegistrationOutput>(`/api/public/profile`, input);
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
/** Permanently deletes the signed-in person's account and their data. */
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface GetAppLinksOutput {
  privacyUrl: string;
  resetPasswordUrl: string;
}
/** Website pages the app opens in a browser. */
export function getAppLinks(): Promise<GetAppLinksOutput> {
  return api.get<GetAppLinksOutput>(`/api/public/links`);
}

export interface GetMyProfileOutput {
  profile: {
    firstName: string;
    lastName: string;
    registrationType: string;
  } | null;
}
/** The signed-in person's ECDcoding profile, or null while registration is unfinished. */
export function getMyProfile(): Promise<GetMyProfileOutput> {
  return api.get<GetMyProfileOutput>(`/api/public/profile`);
}
