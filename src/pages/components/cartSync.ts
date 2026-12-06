import { Locator } from "@playwright/test";

/**
 * Clicks a button that changes the cart and waits until the server has applied the change.
 *
 * The cart is stored server-side (POST/DELETE /api/cart/items) while the UI updates optimistically,
 * so without this wait the next click or a navigation to /cart can race the pending request and see a stale cart.
 */
export async function clickAndWaitForCartUpdate(button: Locator): Promise<void> {
    const cartUpdated = button.page().waitForResponse(response =>
        new URL(response.url()).pathname.startsWith("/api/cart/items") && response.request().method() !== "GET");

    await button.click();
    await cartUpdated;
}
