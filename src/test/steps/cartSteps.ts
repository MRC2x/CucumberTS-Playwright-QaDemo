import { Then, When } from "@cucumber/cucumber";
import { expect } from "../../infra/expect";
import { CustomWorld } from "../../hooks/world";

When("selected item is added to the cart", async function (this: CustomWorld) {
    const name = this.requireSelectedProductName();

    await expect(this.cartPage.cartItems.filter({ hasText: name }), `Cart should contain the selected product '${name}'`).toHaveCount(1);
});

Then("user clicks on {string} button on the Cart page", async function (this: CustomWorld, buttonName: string) {
    const button = this.cartPage.buttonByName(buttonName);

    await expect(button, `User should be able to click on the '${buttonName}' button`).toBeEnabled();
    await button.click();
});

Then("added items are present in the cart", async function (this: CustomWorld) {
    const { cartItems } = this.cartPage;
    const names = this.selectedProductNames;

    await expect(cartItems, `Cart should contain ${names.length} items`).toHaveCount(names.length);

    for (const name of names)
        await expect(cartItems.filter({ hasText: name }), `Cart should contain the selected product '${name}'`).toHaveCount(1);
});

Then("the cart is empty", async function (this: CustomWorld) {
    await expect(this.cartPage.cartItems, "Cart should be empty").toHaveCount(0);
});
