import { Browser, chromium, firefox, webkit } from "@playwright/test";
import { config } from "./config";

const browserTypes = { chromium, firefox, webkit };

/** Launches the browser selected by the BROWSER parameter. One browser per worker process */
export function launchBrowser(): Promise<Browser> {
    return browserTypes[config.browser].launch({ headless: config.headless });
}

/**
 * User agent to set on every context, or undefined to keep the browser's own.
 *
 * Headless Chromium announces itself as `HeadlessChrome/<version>`, and qademo.com's Cloudflare WAF
 * answers that with a 403 "Attention Required" page. The real UA is read from the browser and only the
 * `Headless` token is dropped, so the version and platform stay consistent with the rest of the browser.
 */
export async function userAgentFor(browser: Browser): Promise<string | undefined> {
    if (config.browser !== "chromium" || !config.headless) return undefined;

    const page = await browser.newPage();
    try {
        return (await page.evaluate(() => navigator.userAgent)).replace("HeadlessChrome/", "Chrome/");
    } finally {
        await page.close();
    }
}
