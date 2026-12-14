const lookInRefund = 'Full refund if within window; credit to original payment source.\nFor hold bookings, the look-in period is calculated from the time the PNR is created.';
const lookInDays = 'Domestic: 7 days; International: 15 days (consider 08th and 16th day respectively).';

const lookInSections: { title: string; text: string; links?: [string, string][]; table?: { headers: string[]; rows: string[][] } }[] = [
    { title: 'DGCA free look-in policy for OTA travel partners', text: 'These airline-specific OTA terms have not been independently verified and can change. Confirm the applicable airline and partner terms and current DGCA requirements before advising a traveller or processing a refund.', table: { headers: ['Airline name', 'OTA look-in window (booking vs cancellation)', 'Route applicability', 'Minimum refund travel days criteria', 'Refund criteria'], rows: [
      ['IndiGo', '24 hours', 'Domestic and International', lookInDays, lookInRefund],
      ['Air India Express', '24 hours', 'Domestic and International', lookInDays, lookInRefund],
      ['Akasa Air', '48 hours', 'Domestic and International', lookInDays, lookInRefund],
      ['SpiceJet', '24 hours', 'Domestic and International', lookInDays, lookInRefund],
      ['Air India', '24 hours', 'Domestic', 'Domestic: 7 days (consider 08th day).', lookInRefund],
    ] } },
];

export const docs: Record<string, { title: string; intro: string; sections: { title: string; text: string; links?: [string, string][]; table?: { headers: string[]; rows: string[][] } }[] }> = {
  'guides/instant-booking': { title: 'Instant booking', intro: 'Search, review and book a flight using your staging wallet.', sections: [
    { title: 'Booking sequence', text: 'Search → Review → Prebook → Create payment → Confirm payment → Booking details. Each response supplies the identifiers needed by the next request.' },
    { title: 'Search and review', text: 'Pick an offerId from the search response and pass it to review. Offer IDs are temporary; search again if the offer has expired.', links: [['Search', '/reference/search'], ['Review', '/reference/review']] },
    { title: 'Prebook and pay', text: 'Submit the review ID with traveller and contact details. Create a payment using the returned prebooking ID. Payment confirmation can spend staging wallet funds.', links: [['Prebook', '/reference/prebook'], ['Create payment', '/reference/payment-create'], ['Confirm payment', '/reference/payment-confirm']] },
    { title: 'Check your booking', text: 'Use the booking ID to retrieve the latest status. If confirmation times out, check booking details before attempting another payment.', links: [['Booking details', '/reference/book-details']] },
  ] },
  'guides/held-booking': { title: 'Hold and release a booking', intro: 'Hold an eligible booking and complete payment before the hold expires.', sections: [
    { title: 'Booking sequence', text: 'Search → Review → Prebook → Hold → Validate hold fare → Booking details → Pay intent → Booking details. Check conditions.isBA in the review response for hold eligibility.' },
    { title: 'Hold and validate', text: 'Use the prebooking ID to place a hold. Use the booking ID to validate the fare and retrieve the current hold expiry and payment details.', links: [['Hold booking', '/reference/book-hold'], ['Validate hold fare', '/reference/book-validate-hold-fare'], ['Booking details', '/reference/book-details']] },
    { title: 'Pay or release', text: 'Confirm before paying the held booking. To release a hold without paying, use the release endpoint. Always check the latest booking status.', links: [['Pay intent', '/reference/payment-pay-intent'], ['Release hold', '/reference/book-release-hold']] },
  ] },
  'guides/cancellation': { title: 'Cancellation', intro: 'Review cancellation charges before submitting a cancellation.', sections: [{ title: 'Sequence', text: 'For CANCELLATION or VOIDED: booking details → request a fresh cancellation-charges quote → submit the matching cancellation → check cancellation status. A missing or stale quote may return HTTP 409. FULL_REFUND skips the quote endpoint and must be submitted directly with the required remarks. Cancellation/refund resolution can be asynchronous.', links: [['Cancellation charges', '/reference/book-cancellation-charges'], ['Cancel', '/reference/book-cancel'], ['Cancellation status', '/reference/book-cancellation-status']] }] },
  'guides/date-change': { title: 'Date changes', intro: 'Find, review and submit reissue options for a booking.', sections: [{ title: 'Sequence', text: 'Reissue search → Reissue review → Reissue submit → Booking details. Review supplier rules and payable amounts before submitting.', links: [['Search options', '/reference/book-reissue-search'], ['Review option', '/reference/book-reissue-review'], ['Submit reissue', '/reference/book-reissue-submit']] }] },
  'guides/add-ons': { title: 'Flight add-ons', intro: 'Review and submit available add-ons for an existing booking.', sections: [{ title: 'Sequence', text: 'Booking details → Add-on options → Submit add-ons. Availability and prices depend on the itinerary and supplier.', links: [['Get options', '/reference/book-addons'], ['Submit add-ons', '/reference/book-addons-submit']] }] },
  concepts: { title: 'Flights API concepts', intro: 'Key terms and timing rules used throughout the integration.', sections: [
    { title: 'Identifiers', text: 'offerId identifies a selected search fare; review_id identifies the review session; prebooking_id identifies the prebooking; payment_intent_id identifies the payment; bookingId identifies the booking.' },
    { title: 'Search results layout', text: 'One-way results are under ONWARD. Domestic return results use ONWARD and RETURN. International return and international multi-city results may be complete itineraries under COMBO. Domestic multi-city results are grouped by leg index ("0", "1", ...) with one offerId per leg; send them to review in leg order. Inspect the keys returned in tripInfos and use the matching offer ID(s) for review.' },
    { title: 'Search limits', text: 'A search accepts up to 9 adults and children combined. Infants cannot exceed adults and are not counted toward that limit. There is no separate children-to-adults ratio rule. If routeInfos is provided, it must contain 2 to 6 legs.' },
    { title: 'Validity', text: 'Offer IDs are valid for 15 minutes. Review and prebooking sessions have their own expiry values in API responses. Holds expire at the returned hold time.' },
    { title: 'Pricing and eligibility', text: 'TF is a fare total in the fare breakdown; commissionAmount represents commission. conditions.isBA indicates whether the reviewed offer supports booking on hold. Read the actual response for current pricing and conditions.' },
    { title: 'Booking status', text: 'A PENDING booking is still being processed. Check booking details later; do not pay again just because ticketing is pending.' },
  ] },
  sandbox: { title: 'Sandbox notes', intro: 'Use the staging environment for integration testing.', sections: [{ title: 'Staging base URL', text: 'https://staging.leamigo.com/agent. Use a key issued for staging. Availability and fares are live-dependent and a sample search may not return the same result later.' }, { title: 'Flight search test scenarios', text: 'Use these scenarios to cover different journey types and passenger combinations. A = adult, C = child and I = infant. Direct and connecting availability depends on the travel date and current staging inventory.', table: { headers: ['#', 'Journey type', 'Route', 'Passengers', 'Flight type'], rows: [
    ['1', 'Oneway', 'DEL–BOM', '1A', 'Direct'],
    ['2', 'Oneway', 'DEL–BOM', '1A', 'Connecting'],
    ['3', 'Oneway', 'DEL–DXB', '2A, 2C', 'Direct'],
    ['4', 'Oneway', 'BOM–SIN', '2A, 2C', 'Connecting'],
    ['5', 'Oneway', 'MAA–DMK', '3A, 2C', 'Direct'],
    ['6', 'Oneway', 'DXB–BKK', '5A, 3C, 2I', 'Direct & connecting'],
    ['7', 'Domestic return', 'DEL–BOM', '1A', 'Direct & connecting'],
    ['8', 'Domestic return', 'DEL–BOM', '3A, 2C', 'Direct'],
    ['9', 'Domestic return', 'DEL–BOM', '5A, 3C, 2I', 'Connecting'],
    ['10', 'International return', 'DEL–DXB', '2A, 2C', 'Direct'],
    ['11', 'Domestic multi-city', 'Any', '5A, 3C, 1I', 'Connecting'],
    ['12', 'International multi-city', 'Any', '4A, 2C, 2I', 'Direct & connecting'],
  ] } }, { title: 'Test bookings', text: 'Staging calls can change a test booking or staging wallet balance. Some IndiGo test bookings return a mock TESTPNR without ticket numbers, which can make cancellation quotes, add-ons and reissue unavailable. Void is not available for LCC bookings. Some Air India staging bookings may issue real e-tickets while void, reissue and cancellation quotes are unavailable; do not create these tests without explicit approval from your Leamigo contact. Confirm airline-specific coverage during certification. A successful sandbox booking does not guarantee production availability or pricing.' }, ...lookInSections] },
  faq: { title: 'Frequently asked questions', intro: 'Answers to common integration questions.', sections: [{ title: 'Can I retry payment confirmation?', text: 'If confirmation times out or its response is lost, check booking details first. Payment sessions are single-use; do not blindly repeat a payment.' }, { title: 'What does PENDING mean?', text: 'Ticketing is still processing. Check booking details later and do not pay again.' }, { title: 'How long can I hold?', text: 'The response provides the hold expiry. Check the actual response and validate the fare before paying.' }, { title: 'Search returned "Flight search failed"', text: 'The response can have HTTP 200 with status:false. Check passenger counts, dates and legs against the search limits, then open My requests, find the call and send the request ID and timestamp to your Leamigo contact.' }, { title: 'Which currency should I use?', text: 'Use the account currency returned by key verification and the payment details returned by the API. Confirm commercial and tax questions with your Leamigo contact.' }] },
};

// Keep the original guidance first and the two reference tables at the end.
const sandboxSections = docs.sandbox!.sections;
const tableSections = sandboxSections.filter(section => section.table);
docs.sandbox!.sections = [
  ...sandboxSections.filter(section => !section.table),
  ...docs.concepts!.sections,
  ...tableSections,
];
