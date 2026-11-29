@Cart
Feature: Cart

  @tmsLink=CART-1
  @CART-1
  Scenario: CART-1: Signed-out user can add available items to the cart
    Given a signed-out user on the "/catalog" page
    When user randomly adds 3 available item from catalog
    Then cart icon shows 3 items in the cart
    When user clicks on the cart icon on the Catalog page
    Then user is on the "/cart" page
    And added items are present in the cart