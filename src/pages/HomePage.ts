import { Locator, Page } from "@playwright/test";
import { NavigationBar } from "./components/NavigationBar";
import { ProductCard } from "./components/ProductCard";

export type HomePageButton = "Browse Products" | "Web MCP" | "User Menu" | "Log Out" | "Cart" | "Sign In" | "Sign Up";

export class HomePage {
    readonly navigationBar: NavigationBar;
    readonly browseProductsButton: Locator;
    readonly webMcpButton: Locator;
    readonly userMenuButton: Locator;
    readonly logOutButton: Locator;
    readonly productCards: Locator;
    readonly laptopBackpackItem: ProductCard;

    constructor(readonly page: Page) {
        this.navigationBar = new NavigationBar(page);
        this.browseProductsButton = page.getByTestId("browse-products-button");
        this.webMcpButton = page.getByTestId("webmcp-button");
        this.userMenuButton = page.getByTestId("navbar-username-link");
        this.logOutButton = page.getByTestId("navbar-logout-button");
        this.productCards = page.getByTestId("home-page").locator(ProductCard.selectors.card);
        this.laptopBackpackItem = this.productCard("Laptop Backpack");
    }

    buttonByName(buttonName: string): Locator {
        switch (buttonName as HomePageButton) {
            case "Browse Products": return this.browseProductsButton;
            case "Web MCP": return this.webMcpButton;
            case "User Menu": return this.userMenuButton;
            case "Log Out": return this.logOutButton;
            case "Cart": return this.navigationBar.cartLink;
            case "Sign In": return this.navigationBar.signInLink;
            case "Sign Up": return this.navigationBar.signUpLink;
            default: throw new Error(`No button found with name: ${buttonName}`);
        }
    }

    /**
     * @param productName exact product name as displayed on the card
     */
    productCard(productName: string): ProductCard {
        return ProductCard.byName(this.productCards, productName);
    }
}
