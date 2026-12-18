# Registration Verification

**Status: NOT COMPLETED.** No pesticide has been verified as registered in Pakistan for any crop-disease combination in this knowledge base.

What was found:
- The Department of Plant Protection (DPP) is Pakistan's National Plant Protection Organization [S007].
- A secondary government document lists DPP page addresses for the list of registered pesticides, the list of banned pesticides and the pesticide laws/rules [S008]: https://plantprotection.gov.pk/services/pesticide-registration/list-of-registered-pesticides-in-pakistan/ (as written there; **not opened or reviewed**).
- A 2023 review states 382 active ingredients were registered in Pakistan as of May 2021 [S009]; registrations change over time.

What is required before any chemical advice is added:
1. Retrieve the current DPP registered list and banned list.
2. Match active ingredient, crop and target to the registered use.
3. Obtain the current product label (dose, interval, PHI, REI, PPE).
4. Record it in `verified_product_records.json` with source IDs, then change the document's `chemical_advice_status`.

Do not use foreign fungicide tables (e.g. Indian advisories [S015] or the Indian-context cotton dataset [S013]) as Pakistani recommendations.
