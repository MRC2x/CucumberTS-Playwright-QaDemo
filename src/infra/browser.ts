import { Browser, chromium, firefox, webkit } from "@playwright/test";
import { config } from "./config";

const browserTypes = { chromium, firefox, webkit };

/** Launches the browser selected by the BROWSER parameter. One browser per worker process */
export function launchBrowser(): Promise<Browser> {
    return browserTypes[config.browser].launch({ headless: config.headless });
}
