import { IWorldOptions, setWorldConstructor, World } from "@cucumber/cucumber";
import { BrowserContext, Page } from "@playwright/test";
import { CartPage } from "../pages/CartPage";
import { CatalogPage } from "../pages/CatalogPage";

/**
 * Per-scenario state, the TS counterpart of TestContext + BrowserSession + PicoContainer DI in the JVM project.
 * Cucumber creates a fresh World for every scenario and passes it as `this` to hooks and steps,
 * so step definitions must be declared with `function`, not arrow functions.
 */
export class CustomWorld extends World {
    // assigned in the Before hook, before any step runs
    context!: BrowserContext;
    page!: Page;

    selectedProductName?: string;
    readonly selectedProductNames: string[] = [];

    constructor(options: IWorldOptions) {
        super(options);
    }

    get catalogPage(): CatalogPage {
        return new CatalogPage(this.page);
    }

    get cartPage(): CartPage {
        return new CartPage(this.page);
    }
}

setWorldConstructor(CustomWorld);
