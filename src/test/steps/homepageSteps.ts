import { Given, When } from "@cucumber/cucumber";
import { signIn } from "../../infra/auth";
import { credentials } from "../../infra/config";
import { CustomWorld } from "../../hooks/world";

Given("a signed-out user on the {string} page", async function (this: CustomWorld, path: string) {
    // relative to BASE_URL, set as the context's baseURL
    await this.page.goto(path);
});

Given("a signed-in user on the {string} page", async function (this: CustomWorld, path: string) {
    await signIn(this.context, credentials.login, credentials.password);
    await this.page.goto(path);
});

When("user clicks on {string} button on the Home page", async function (this: CustomWorld, buttonName: string) {
    await this.homePage.buttonByName(buttonName).click();
});
