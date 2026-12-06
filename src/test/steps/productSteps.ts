import { Then } from "@cucumber/cucumber";
import { expect } from "../../infra/expect";
import { CustomWorld } from "../../hooks/world";

Then("user is on the product page of the selected item", async function (this: CustomWorld) {
    const itemName = this.requireSelectedProductName();
    const slug = itemName.toLowerCase().replaceAll(" ", "-");

    await expect(this.page, `'${itemName}' product page should be opened`).toHaveURL(new RegExp(`/products/${escapeRegExp(slug)}$`));
    await expect(this.productPage.productName, `Product page should show '${itemName}' as the product name`).toHaveText(itemName);
});

Then("user clicks on {string} button on the Product page", async function (this: CustomWorld, buttonName: string) {
    const button = this.productPage.buttonByName(buttonName);

    await expect(button, `Product page should have the '${buttonName}' button enabled`).toBeEnabled();
    await this.productPage.clickButton(buttonName);
});

function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
