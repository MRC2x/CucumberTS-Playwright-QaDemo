import { Locator } from "@playwright/test";

export class ProductCard {
    readonly link: Locator;
    readonly image: Locator;
    readonly outOfStockBadge: Locator;
    readonly lowStockBadge: Locator;
    readonly name: Locator;
    readonly description: Locator;
    readonly price: Locator;
    readonly addToCartButton: Locator;
    readonly removeFromCartButton: Locator;

    constructor(readonly root: Locator) {
        this.link = root.locator("[data-testid^='product-link-']");
        this.image = root.locator("[data-testid^='product-image-']");
        this.outOfStockBadge = root.locator(ProductCard.selectors.outOfStockBadge);
        this.lowStockBadge = root.locator("[data-testid^='product-low-stock-badge-']");
        this.name = root.locator(ProductCard.selectors.name);
        this.description = root.locator("[data-testid^='product-description-']");
        this.price = root.locator("[data-testid^='product-price-']");
        this.addToCartButton = root.locator("[data-testid^='product-add-to-cart-']");
        this.removeFromCartButton = root.locator("[data-testid^='product-remove-from-cart-']");
    }

    static readonly selectors = {
        card: "[data-testid^='product-card-']",
        name: "[data-testid^='product-name-']",
        outOfStockBadge: "[data-testid^='product-out-of-stock-badge-']",
    } as const;

    /**
     * @param productCards locator matching all product cards in a container
     * @param productName exact product name as displayed on the card
     */
    static byName(productCards: Locator, productName: string): ProductCard {
        return new ProductCard(productCards.filter({
            has: productCards.page().getByRole("heading", { name: productName, exact: true }),
        }));
    }
}
