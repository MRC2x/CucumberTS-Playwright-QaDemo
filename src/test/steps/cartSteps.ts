import { Then } from "@cucumber/cucumber";
import { expect } from "../../infra/expect";
import { CustomWorld } from "../../hooks/world";

Then("added items are present in the cart", async function (this: CustomWorld) {
    const { cartItems } = this.cartPage;
    const names = this.selectedProductNames;

    await expect(cartItems, `Cart should contain ${names.length} items`).toHaveCount(names.length);

    for (const name of names)
        await expect(cartItems.filter({ hasText: name }), `Cart should contain the selected product '${name}'`).toHaveCount(1);
});
