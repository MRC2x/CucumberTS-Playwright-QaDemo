import { expect as baseExpect } from "@playwright/test";
import { timeouts } from "./config";

/**
 * Playwright's web-first assertions with the project's default timeout.
 * Unlike the Java binding, JS assertions accept a custom message: expect(locator, "message").toHaveText(...),
 * so no Asserter/verify wrapper is needed.
 */
export const expect = baseExpect.configure({ timeout: timeouts.long });
