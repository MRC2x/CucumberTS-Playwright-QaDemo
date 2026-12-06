import { Locator, Page } from "@playwright/test";
import { clickAndWaitForCartUpdate } from "./components/cartSync";

export type ProductPageButton = "Add to Cart" | "In Cart" | "View Cart";

export class ProductPage {
    readonly root: Locator;
    readonly backToCatalogLink: Locator;
    readonly productImage: Locator;
    readonly productName: Locator;
    readonly productPrice: Locator;
    readonly productDescription: Locator;
    readonly addToCartButton: Locator;
    readonly inCartButton: Locator;
    readonly viewCartButton: Locator;

    constructor(readonly page: Page) {
        this.root = page.getByTestId("product-page");
        this.backToCatalogLink = this.root.getByTestId("product-back-to-catalog");
        this.productImage = this.root.getByTestId("product-detail-image");
        this.productName = this.root.getByTestId("product-detail-name");
        this.productPrice = this.root.getByTestId("product-detail-price");
        this.productDescription = this.root.getByTestId("product-detail-description");
        this.addToCartButton = this.root.getByTestId("product-add-to-cart-button");
        this.inCartButton = this.root.getByTestId("product-remove-from-cart-button");
        this.viewCartButton = this.root.getByTestId("product-view-cart-button");
    }

    buttonByName(buttonName: string): Locator {
        switch (buttonName as ProductPageButton) {
            case "Add to Cart": return this.addToCartButton;
            case "In Cart": return this.inCartButton;
            case "View Cart": return this.viewCartButton;
            default: throw new Error(`No button found with name: ${buttonName}`);
        }
    }

    /** Clicks the button; for the ones that change the cart, also waits until the server has applied the change */
    async clickButton(buttonName: string): Promise<void> {
        const button = this.buttonByName(buttonName);

        if (button === this.addToCartButton || button === this.inCartButton)
            await clickAndWaitForCartUpdate(button);
        else
            await button.click();
    }
}
