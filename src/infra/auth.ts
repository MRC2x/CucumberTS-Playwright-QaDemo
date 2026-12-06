import { BrowserContext } from "@playwright/test";

/**
 * Signs the user in via API, skipping the login UI. Must be called before the first navigation.
 *
 * The app restores a session on page load only when both are present:
 * the HttpOnly `refresh_token` cookie (set into the context by the login response, since
 * `context.request` shares the context's cookie storage) and the `auth-storage` localStorage entry
 * (seeded by an init script).
 *
 * @param context browser context to sign the user into, its baseURL is used for the API call
 * @param login user's login (username or email)
 * @param password user's password
 */
export async function signIn(context: BrowserContext, login: string, password: string): Promise<void> {
    const response = await context.request.post("/api/auth/login", { data: { username: login, password } });

    if (!response.ok())
        throw new Error(`API sign-in as '${login}' failed: ${response.status()} ${await response.text()}`);

    const { user } = (await response.json()).data;
    const authStorage = JSON.stringify({ state: { user, isAuthenticated: true }, version: 0 });

    // only seed when absent, so a sign-out during the scenario isn't undone by the next navigation
    await context.addInitScript(value => {
        if (!localStorage.getItem("auth-storage"))
            localStorage.setItem("auth-storage", value);
    }, authStorage);
}
