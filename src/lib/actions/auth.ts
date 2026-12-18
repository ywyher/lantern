import ky from "ky";

const paths = {
  join: "sign-up/email",
  login: "sign-in/email",
  forgot: "request-password-reset",
  reset: "reset-password",
};
export type AuthMode = keyof typeof paths;
export function submitAuth(
  mode: AuthMode,
  data: { name?: string; email?: string; password?: string },
) {
  const json =
    mode === "forgot"
      ? { email: data.email, redirectTo: `${location.origin}/reset` }
      : mode === "reset"
        ? {
            token: new URLSearchParams(location.search).get("token"),
            newPassword: data.password,
          }
        : { ...data, callbackURL: `${location.origin}/feed` };
  return ky
    .post(`/api/auth/${paths[mode]}`, { json })
    .json<{ token?: string }>();
}
