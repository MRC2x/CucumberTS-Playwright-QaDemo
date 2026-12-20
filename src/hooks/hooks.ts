import { After, AfterAll, Before, BeforeAll, setDefaultTimeout, Status } from "@cucumber/cucumber";
import { Browser } from "@playwright/test";
import { readFileSync } from "node:fs";
import { launchBrowser, userAgentFor } from "../infra/browser";
import { config, timeouts } from "../infra/config";
import { log } from "../infra/logger";
import { CustomWorld } from "./world";

// Cucumber's own default is 5s per step, too short for UI steps
setDefaultTimeout(timeouts.step);

// one browser per worker process, reused by all its scenarios; every scenario gets a fresh context
let browser: Browser;
let userAgent: string | undefined;

BeforeAll(async function () {
    log.info(`Launching ${config.browser} (headless: ${config.headless})`);
    browser = await launchBrowser();
    userAgent = await userAgentFor(browser);
});

Before(async function (this: CustomWorld, { pickle }) {
    log.info(`Scenario started: ${pickle.name}`);

    this.context = await browser.newContext({
        baseURL: config.baseUrl,
        userAgent,
        locale: "en-US",
        ignoreHTTPSErrors: true,
        viewport: { width: 1920, height: 1200 },
        recordVideo: config.video ? { dir: "test-results/videos" } : undefined,
    });
    this.context.setDefaultTimeout(timeouts.default);

    if (config.trace)
        await this.context.tracing.start({ screenshots: true, snapshots: true, sources: false });

    this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, { pickle, result }) {
    // Before failed (e.g. the browser didn't start): nothing to clean up, don't hide the original error
    if (!this.context) return;

    const failed = result?.status === Status.FAILED;
    // collected before context.close(), which flushes the videos to disk
    const videos = this.context.pages().map(page => page.video()).filter(video => video !== null);
    const tracePath = failed && config.trace ? `test-results/traces/${fileNameFor(pickle.name, pickle.id)}.zip` : undefined;

    try {
        if (failed) {
            for (const page of this.context.pages())
                this.attach(await page.screenshot({ fullPage: true }), { mediaType: "image/png", fileName: "Failure screenshot.png" });
        }
    } finally {
        // the trace is saved only for failed scenarios
        if (config.trace) await this.context.tracing.stop(tracePath ? { path: tracePath } : undefined);
        await this.context.close();
    }

    // videos are kept only for failed scenarios
    for (const video of videos) {
        if (failed) this.attach(readFileSync(await video.path()), { mediaType: "video/webm", fileName: "Failure video.webm" });
        else await video.delete();
    }

    if (tracePath) {
        // Allure 3 renders this media type in its embedded trace viewer;
        // otherwise open the file with `npx playwright show-trace <file>` or drop it on https://trace.playwright.dev
        this.attach(readFileSync(tracePath), { mediaType: "application/vnd.allure.playwright-trace", fileName: "Failure trace.zip" });
        log.info(`Trace saved: ${tracePath}`);
    }

    log.info(`Scenario ${result?.status}: ${pickle.name}`);
});

AfterAll(async function () {
    await browser?.close();
});

function fileNameFor(scenarioName: string, id: string): string {
    return `${scenarioName.replace(/[^A-Za-z0-9._-]+/g, "_")}_${id.slice(0, 8)}`;
}
