# Business scenarios shared by both suites.
# Each scenario ID (TC-xx) appears in the matching Cypress and Playwright test titles.

Feature: TollPay - toll and violation payments

  Background:
    Given the driver "driver@toll.demo" has plates 7ABC123 and 8XYZ789
    And the account has 5 unpaid tolls totalling $39.80

  @smoke
  Scenario: TC-01 Driver signs in
    When the driver signs in with valid credentials
    Then the unpaid tolls page is shown

  Scenario: TC-01b Invalid password is rejected
    When the driver signs in with a wrong password
    Then "Invalid email or password" is shown

  @smoke @security
  Scenario: TC-02 Card is tokenized before it is saved
    When the driver adds a Visa card 4242 4242 4242 4242
    Then the card number is sent only to the tokenization endpoint
    And the save-card request contains only a token
    And the card is listed as "VISA ****4242"

  Scenario Outline: TC-03 Card validation
    When the driver adds a card that <case>
    Then the <field> error "<error>" is shown
    Examples: see shared/test-data.json → invalidCards

  @smoke
  Scenario: TC-04 Pay selected tolls
    Given a saved Visa card
    When the driver selects tolls T1004 and T1002 and pays
    Then a receipt for $19.40 is shown
    And 3 unpaid tolls remain

  Scenario: TC-05 Select all shows the full balance
    When the driver selects all tolls
    Then the selected total is $39.80

  Scenario: TC-06 Declined card
    Given a saved card that is always declined
    When the driver pays a toll with it
    Then "Your card was declined" is shown
    And the toll is still unpaid

  Scenario: TC-07 On-time violation has no late fee
    When the driver looks up V-2026-0001 for plate 7ABC123
    Then the total due is $13.75 and no late fee is shown

  Scenario: TC-08 Overdue violation adds a $25 late fee
    When the driver looks up V-2026-0002 for plate 8XYZ789
    Then the status is OVERDUE and the total due is $36.10

  @smoke
  Scenario: TC-09 Pay a violation
    Given a saved Visa card
    When the driver pays violation V-2026-0001
    Then a receipt number is shown
    And looking it up again shows PAID with no pay option

  Scenario: TC-10 Violation not found
    When the driver looks up V-2026-0001 with a different plate
    Then "No violation found for that number and plate" is shown

  @api @security
  Scenario: TC-11 Card APIs never expose or accept raw card numbers
    Then tokenize returns only token, brand and last4
    And POST /api/cards rejects a raw card number with 400

  @api
  Scenario: TC-12 A toll cannot be paid twice
    Given toll T1001 has been paid
    When it is paid again through the API
    Then the API responds 409 ALREADY_PAID
