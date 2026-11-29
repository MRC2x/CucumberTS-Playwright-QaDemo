import { Locator, Page } from "@playwright/test";
import { ProductCard } from "./components/ProductCard";

export class CatalogPage {
    readonly root: Locator;
    readonly title: Locator;
    readonly productCount: Locator;
    readonly productGrid: Locator;
    readonly productCards: Locator;
    readonly availableProductCards: Locator;
    readonly outOfStockProductCards: Locator;
    readonly cartButton: Locator;
    readonly cartButtonCount: Locator;

    constructor(readonly page: Page) {
        this.root = page.getByTestId("catalog-page");
        this.title = this.root.getByTestId("catalog-heading");
        this.productCount = this.root.getByTestId("catalog-product-count");
        this.productGrid = this.root.getByTestId("product-grid");
        this.productCards = this.productGrid.locator(ProductCard.selectors.card);

        // inner locator of has/hasNot is matched inside each card, so it must be built from page, not from root
        const outOfStockBadge = page.locator(ProductCard.selectors.outOfStockBadge);
        this.availableProductCards = this.productCards.filter({ hasNot: outOfStockBadge });
        this.outOfStockProductCards = this.productCards.filter({ has: outOfStockBadge });
        this.cartButton = page.getByTestId("navbar-cart-link");
        this.cartButtonCount = this.cartButton.getByTestId("navbar-cart-badge");
    }

    /**
     * @param productName exact product name as displayed on the card
     */
    productCard(productName: string): ProductCard {
        return ProductCard.byName(this.productCards, productName);
    }

    /**
     * Picks a random in-stock product. The card is located by its name, so it stays stable if the grid re-renders
     */
    async randomAvailableProductCard(): Promise<ProductCard> {
        const [card] = await this.randomAvailableProductCards(1);
        return card;
    }

    /**
     * Picks `count` distinct random in-stock products. Cards are located by name, so they stay stable if the grid re-renders
     */
    async randomAvailableProductCards(count: number): Promise<ProductCard[]> {
        // allTextContents() doesn't wait, so wait for the grid to render first
        await this.availableProductCards.first().waitFor();
        const productNames = (await this.availableProductCards.locator(ProductCard.selectors.name).allTextContents())
            .map(name => name.trim());

        if (productNames.length < count)
            throw new Error(`Requested ${count} available products, but only ${productNames.length} are in stock`);

        return shuffle(productNames).slice(0, count).map(name => this.productCard(name));
    }
}

/** Fisher–Yates shuffle, returns a new array */
function shuffle<T>(items: readonly T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
