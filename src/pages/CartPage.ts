import { Locator, Page } from "@playwright/test";

export type CartPageButton = "Clear Cart" | "Proceed to Checkout" | "Continue Shopping";

export class CartPage {
    readonly root: Locator;
    readonly clearCartButton: Locator;
    readonly proceedToCheckoutButton: Locator;
    readonly continueShoppingButton: Locator;
    readonly totalPrice: Locator;
    readonly cartItems: Locator;

    constructor(readonly page: Page) {
        this.root = page.getByTestId("cart-page");
        this.clearCartButton = this.root.getByTestId("clear-cart-button");
        this.proceedToCheckoutButton = this.root.getByTestId("proceed-to-checkout-button");
        this.continueShoppingButton = this.root.getByTestId("continue-shopping-button");
        this.totalPrice = this.root.getByTestId("order-total");
        this.cartItems = this.root.locator("[data-testid^='cart-items-list'] > div");
    }

    buttonByName(buttonName: string): Locator {
        switch (buttonName as CartPageButton) {
            case "Clear Cart": return this.clearCartButton;
            case "Proceed to Checkout": return this.proceedToCheckoutButton;
            case "Continue Shopping": return this.continueShoppingButton;
            default: throw new Error(`No button found with name: ${buttonName}`);
        }
    }
}
