import { Then, When } from "@cucumber/cucumber";
import { expect } from "../../infra/expect";
import { log } from "../../infra/logger";
import { CustomWorld } from "../../hooks/world";

When("user randomly adds {int} available item from catalog", async function (this: CustomWorld, numberOfItems: number) {
    for (const item of await this.catalogPage.randomAvailableProductCards(numberOfItems)) {
        const itemName = (await item.name.textContent())?.trim() ?? "";
        log.info(`Adding item '${itemName}' to cart`);
        this.selectedProductNames.push(itemName);

        await item.addToCart();
    }
});

Then("cart icon shows {int} items in the cart", async function (this: CustomWorld, numberOfItems: number) {
    const counter = this.catalogPage.cartButtonCount;

    if (numberOfItems === 0)
        await expect(counter, "Cart button counter should not be visible").toBeHidden();
    else
        await expect(counter, `Cart button counter should show '${numberOfItems}' items`).toHaveText(String(numberOfItems));
});

When("user clicks on the cart icon on the Catalog page", async function (this: CustomWorld) {
    await this.catalogPage.cartButton.click();
});

When("user selects any available item from catalog", async function (this: CustomWorld) {
    const item = await this.catalogPage.randomAvailableProductCard();

    const itemName = (await item.name.textContent())?.trim() ?? "";
    log.info(`Selecting item '${itemName}' from catalog`);
    this.selectedProductName = itemName;

    await item.link.click();
});

Then("X button is present and active on the card of the added item", async function (this: CustomWorld) {
    const { removeFromCartButton } = this.catalogPage.productCard(this.requireLastAddedProductName());

    await expect(removeFromCartButton, "'X' button should be visible on the item card").toBeVisible();
    await expect(removeFromCartButton, "'X' button should be enabled on the item card").toBeEnabled();
});

When("user clicks on the X button on the added item card", async function (this: CustomWorld) {
    await this.catalogPage.productCard(this.requireLastAddedProductName()).removeFromCart();
});
