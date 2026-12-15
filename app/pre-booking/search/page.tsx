import { PortalFrame } from '@/components/portal-nav';
import { CopyEndpoint } from '@/components/copy-endpoint';
import { KeyAccess, Tester } from '@/components/tester';
import { operations } from '@/lib/reference';

const journeyRows = [
  ['Domestic / international one-way', 'ONWARD', 'Select one offerId.'],
  ['Domestic return', 'ONWARD + RETURN', 'Select the onward and return offer IDs from the same search.'],
  ['International return / multi-city', 'COMBO (may vary)', 'Select the returned complete itinerary and its offer ID.'],
  ['Domestic multi-city (2–6 legs)', 'Indexed keys: 0, 1, …', 'Select one offerId per leg, in leg order.'],
];
const requestRows = [
  ['from', 'root', 'String', 'Origin airport/city code. For multi-city, use the first leg.', 'M'],
  ['to', 'root', 'String', 'Destination airport/city code. For multi-city, use the first leg.', 'M'],
  ['date', 'root', 'String', 'Departure date (YYYY-MM-DD). For multi-city, use the first leg.', 'M'],
  ['returnDate', 'root', 'String', 'Return date (YYYY-MM-DD) for a return search.', 'O'],
  ['tripType', 'root', 'String', 'Set to multicity for a multi-city search.', 'O'],
  ['routeInfos', 'root', 'Array', 'Multi-city legs; 2 to 6 items, each with from, to and date.', 'For multi-city'],
  ['routeInfos[].from / to', 'routeInfos', 'String', 'Three-letter origin and destination airport codes for each leg.', 'M per leg'],
  ['routeInfos[].date', 'routeInfos', 'String', 'Travel date for the leg (YYYY-MM-DD).', 'M per leg'],
  ['ADULT', 'root', 'Integer', 'Adults, minimum 1; defaults to 1.', 'O'],
  ['CHILD', 'root', 'Integer', 'Children; defaults to 0. Adults and children combined cannot exceed 9.', 'O'],
  ['INFANT', 'root', 'Integer', 'Infants; defaults to 0 and cannot exceed the adult count.', 'O'],
  ['cabinClass', 'root', 'String', 'ECONOMY, PREMIUM_ECONOMY, BUSINESS or FIRST; defaults to ECONOMY.', 'O'],
  ['preferredAirline', 'root', 'String[]', 'Preferred two-letter airline codes, for example ["6E"].', 'O'],
  ['isDirectFlight / isConnectingFlight', 'root', 'Boolean', 'Flight-type filters. Both cannot be false.', 'O'],
  ['pft', 'root', 'String', 'REGULAR, STUDENT or SENIOR_CITIZEN; defaults to REGULAR.', 'O'],
];
const responseRows = [
  ['status', 'root', 'Boolean', 'Whether the search succeeded. Check this even when HTTP status is 200.'],
  ['searchResult.tripInfos', 'data', 'Object', 'Itineraries grouped by journey type or leg.'],
  ['sI', 'tripInfos[]', 'Array', 'Flight segments, including airline, airports and times.'],
  ['totalPriceList', 'tripInfos[]', 'Array', 'Available fares for the itinerary.'],
  ['offerId', 'totalPriceList[]', 'String', 'Leamigo offer ID to send in offerIds to review; valid for 15 minutes.'],
  ['fd.ADULT.fC.TF', 'totalPriceList[]', 'Number', 'Total fare shown in the passenger fare breakdown.'],
  ['fd.ADULT.fC.commissionAmount', 'totalPriceList[]', 'Number', 'Commission amount when returned.'],
  ['fd.ADULT.cc', 'totalPriceList[]', 'String', 'Cabin class in the fare breakdown.'],
];

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return <div className="doc-table-wrap" role="region" aria-label={`${headers[0]} table`} tabIndex={0}><table className="doc-table"><thead><tr>{headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j}>{value}</td>)}</tr>)}</tbody></table></div>;
}

export default function SearchApiPage() {
  const search = operations().find(op => op.id === 'search');
  return <PortalFrame><div className="search-api-page"><div className="search-api-kicker">PRE-BOOKING · STEP 1</div><h1>Search API</h1><p className="search-api-intro">Search one-way, return and multi-city flights. Select Leamigo offer IDs from the response and use them for review within 15 minutes.</p><div className="search-api-endpoint"><span className="method">POST</span><code>/api/v1/flights/search</code><CopyEndpoint value="/api/v1/flights/search"/></div><p className="search-api-base">Staging base URL: <code>https://staging.leamigo.com/agent</code> · Header: <code>x-api-key</code></p>
    <section className="search-api-section"><h2>Journey types &amp; response structure</h2><p>Response keys are under <code>data.searchResult.tripInfos</code>. Use the actual response to select the appropriate itinerary and fare.</p><Table headers={['Journey type', 'Response key', 'Offer IDs for review']} rows={journeyRows}/></section>
    <section className="search-api-section"><h2>Request fields</h2><p>M = mandatory, O = optional. Dates must not be in the past; the return date cannot be before departure.</p><Table headers={['Field', 'Parent', 'Type', 'Description', 'M/O']} rows={requestRows}/></section>
    <section className="search-api-section"><h2>Key response fields</h2><Table headers={['Field', 'Parent', 'Type', 'Description']} rows={responseRows}/></section>
    <section className="search-api-section"><h2>Try the Search API</h2><KeyAccess/>{search && <Tester method={search.method} endpoint={search.endpoint} example={search.example}/>}</section>
    {search && <section className="search-api-section"><details><summary>Request and response examples</summary><article className="reference-content" dangerouslySetInnerHTML={{ __html: search.html }}/></details></section>}
  </div></PortalFrame>;
}
