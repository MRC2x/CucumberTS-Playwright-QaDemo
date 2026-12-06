import { IWorldOptions, setWorldConstructor, World } from "@cucumber/cucumber";
import { BrowserContext, Page } from "@playwright/test";
import { CartPage } from "../pages/CartPage";
import { CatalogPage } from "../pages/CatalogPage";
import { HomePage } from "../pages/HomePage";
import { ProductPage } from "../pages/ProductPage";

/**
 * Per-scenario state, the TS counterpart of TestContext + BrowserSession + PicoContainer DI in the JVM project.
 * Cucumber creates a fresh World for every scenario and passes it as `this` to hooks and steps,
 * so step definitions must be declared with `function`, not arrow functions.
 */
export class CustomWorld extends World {
    // assigned in the Before hook, before any step runs
    context!: BrowserContext;
    page!: Page;

    /** product opened from the catalog ("user selects any available item from catalog") */
    selectedProductName?: string;
    /** products added to the cart from the catalog, in the order they were added */
    readonly selectedProductNames: string[] = [];

    constructor(options: IWorldOptions) {
        super(options);
    }

    /** The product selected by an earlier step, fails with a clear message if none was */
    requireSelectedProductName(): string {
        if (!this.selectedProductName)
            throw new Error("No product was selected by a previous step");
        return this.selectedProductName;
    }

    /** The product most recently added to the cart from the catalog, fails with a clear message if none was */
    requireLastAddedProductName(): string {
        const name = this.selectedProductNames.at(-1);
        if (!name)
            throw new Error("No product was added to the cart by a previous step");
        return name;
    }

    get homePage(): HomePage {
        return new HomePage(this.page);
    }

    get catalogPage(): CatalogPage {
        return new CatalogPage(this.page);
    }

    get productPage(): ProductPage {
        return new ProductPage(this.page);
    }

    get cartPage(): CartPage {
        return new CartPage(this.page);
    }
}

setWorldConstructor(CustomWorld);
