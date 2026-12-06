import { Locator, Page } from "@playwright/test";

/**
 * Top navigation bar shared by all pages
 */
export class NavigationBar {
    readonly root: Locator;
    readonly logo: Locator;
    readonly productsLink: Locator;
    readonly cartLink: Locator;
    readonly signInLink: Locator;
    readonly signUpLink: Locator;
    readonly mobileMenuButton: Locator;

    constructor(page: Page) {
        this.root = page.getByTestId("navbar");
        this.logo = this.root.getByTestId("navbar-logo");
        this.productsLink = this.root.getByTestId("navbar-products-link");
        this.cartLink = this.root.getByTestId("navbar-cart-link");
        this.signInLink = this.root.getByTestId("navbar-signin-link");
        this.signUpLink = this.root.getByTestId("navbar-signup-link");
        this.mobileMenuButton = this.root.getByTestId("navbar-mobile-menu-button");
    }
}
