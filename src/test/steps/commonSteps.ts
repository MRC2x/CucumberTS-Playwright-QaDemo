import { Then } from "@cucumber/cucumber";
import { expect } from "../../infra/expect";
import { CustomWorld } from "../../hooks/world";

Then("user is on the {string} page", async function (this: CustomWorld, path: string) {
    // a relative URL is resolved against the context's baseURL
    await expect(this.page, `User should be on the '${path}' page`).toHaveURL(path);
});
