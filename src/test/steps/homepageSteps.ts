import { Given } from "@cucumber/cucumber";
import { CustomWorld } from "../../hooks/world";

Given("a signed-out user on the {string} page", async function (this: CustomWorld, path: string) {
    // relative to BASE_URL, set as the context's baseURL
    await this.page.goto(path);
});
