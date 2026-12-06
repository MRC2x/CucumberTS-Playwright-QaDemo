/**
 * Runtime parameters, read from environment variables (the TS counterpart of the -D system properties
 * of the JVM project). Example: BROWSER=firefox HEADLESS=true npm test
 */

export type BrowserName = "chromium" | "firefox" | "webkit";

const SUPPORTED_BROWSERS: readonly BrowserName[] = ["chromium", "firefox", "webkit"];

function bool(name: string, defaultValue: boolean): boolean {
    const value = process.env[name]?.trim().toLowerCase();
    return value ? value === "true" : defaultValue;
}

function browserName(): BrowserName {
    const value = (process.env.BROWSER ?? "chromium").trim().toLowerCase();
    const name = value === "chrome" ? "chromium" : value;

    if (!SUPPORTED_BROWSERS.includes(name as BrowserName))
        throw new Error(`Unsupported BROWSER '${value}', use one of: ${SUPPORTED_BROWSERS.join(", ")}`);

    return name as BrowserName;
}

function required(name: string): string {
    const value = process.env[name]?.trim();

    if (!value)
        throw new Error(`Environment variable '${name}' is not set, pass it as ${name}=...`);

    return value;
}

export const config = {
    baseUrl: process.env.BASE_URL ?? "https://qademo.com",
    browser: browserName(),
    headless: bool("HEADLESS", false),
    video: bool("VIDEO", false),
    trace: bool("TRACE", true),
} as const;

/**
 * Test user credentials, required only by signed-in scenarios, so they are read lazily:
 * signed-out scenarios run without them, signed-in ones fail fast with a clear message
 */
export const credentials = {
    get login(): string { return required("LOGIN"); },
    get password(): string { return required("PASSWORD"); },
};

/** Timeouts in milliseconds, same values as in the JVM project */
export const timeouts = {
    /** Playwright assertions (expect) */
    long: 15_000,
    /** Playwright actions and navigation */
    default: 10_000,
    /** a whole Cucumber step, must be longer than any single Playwright wait inside it */
    step: 60_000,
} as const;
