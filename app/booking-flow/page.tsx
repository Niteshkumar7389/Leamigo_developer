import { PortalFrame } from '@/components/portal-nav';

type BoxProps = { x: number; y: number; width?: number; label: string; kind?: 'normal' | 'optional' | 'search' | 'success' | 'danger' };

function Box({ x, y, width = 92, label, kind = 'normal' }: BoxProps) {
  const lines = label.split('\n');
  return <g className={`booking-box ${kind}`}><rect x={x - width / 2} y={y} width={width} height={28} rx="4"/><text x={x} y={y + (lines.length === 1 ? 17 : 11)} textAnchor="middle">{lines.map((line, i) => <tspan x={x} dy={i ? 10 : 0} key={line}>{line}</tspan>)}</text></g>;
}

function Decision({ x, y, label }: { x: number; y: number; label: string }) {
  return <g className="booking-decision"><path d={`M ${x} ${y} l 43 37 l -43 37 l -43 -37 Z`}/><text x={x} y={y + 34} textAnchor="middle">{label.split('\n').map((line, i) => <tspan x={x} dy={i ? 10 : 0} key={line}>{line}</tspan>)}</text></g>;
}

function Diagram({ ssr }: { ssr: boolean }) {
  const shift = ssr ? 48 : 0;
  return <div className="booking-diagram"><h2>{ssr ? 'WITH SSR BOOKING FLOW' : 'WITHOUT SSR BOOKING FLOW'}</h2><svg viewBox="-20 0 440 690" role="img" aria-label={`${ssr ? 'With' : 'Without'} SSR booking flow: search, optional fare rule, review, booking, and optional hold confirmation`}>
    <g className="booking-lines">
      <path d="M200 38 V54 M200 82 V96"/>
      {ssr ? <path d="M200 124 V136 M200 136 H155 V148 M200 136 H245 V148 M155 176 V184 H200 V192 M245 176 V184 H200"/> : <path d="M200 124 V144 M242 110 H270"/>}
      <path d={`M157 ${181 + shift} H100 V${248 + shift} M243 ${181 + shift} H300 V${248 + shift} M100 ${276 + shift} V${294 + shift} M300 ${276 + shift} V${294 + shift} M100 ${322 + shift} V${339 + shift} M100 ${413 + shift} V${430 + shift} M100 ${458 + shift} V${475 + shift} M57 ${512 + shift} H40 V${560 + shift} M143 ${512 + shift} H170 V${560 + shift} M40 ${588 + shift} V${602 + shift}`}/>
    </g>
    <Box x={200} y={10} width={112} label="Search" kind="search"/>
    <Box x={200} y={54} width={74} label="Fare Rule" kind="optional"/><text className="booking-small" x="237" y="70">Optional</text>
    <Box x={200} y={96} width={ssr ? 218 : 84} label={ssr ? 'Review (Meal, Baggage, ExtraService)' : 'Review'}/>
    {ssr ? <><Box x={155} y={148} width={82} label="Seat Map" kind="optional"/><Box x={245} y={148} width={82} label="Fare Rule" kind="optional"/><text className="booking-small" x="155" y="144" textAnchor="middle">Optional</text><text className="booking-small" x="245" y="144" textAnchor="middle">Optional</text></> : <><Box x={307} y={96} width={74} label="Fare Rule" kind="optional"/><text className="booking-small" x="250" y="95">Optional</text></>}
    <Decision x={200} y={144 + shift} label={'If Hold\nBooking'}/>
    <text className="booking-small" x="119" y={177 + shift}>Yes</text><text className="booking-small" x="270" y={177 + shift}>No</text>
    <Box x={100} y={248 + shift} label="Block"/><Box x={300} y={248 + shift} width={108} label="Confirm Book" kind="success"/>
    <Box x={100} y={294 + shift} width={106} label="Booking Detail"/><Box x={300} y={294 + shift} width={106} label="Booking Detail"/>
    <Decision x={100} y={339 + shift} label={'If Hold Booking\nto Confirm?'}/>
    <Box x={100} y={430 + shift} width={154} label="Confirm Fare Before Ticketing"/>
    <Decision x={100} y={475 + shift} label={'If fare is\navailable'}/>
    <text className="booking-small" x="43" y={506 + shift}>Yes</text><text className="booking-small" x="149" y={506 + shift}>No</text>
    <Box x={40} y={560 + shift} width={92} label="Hold Confirm" kind="success"/><Box x={170} y={560 + shift} width={96} label={'Contact Customer\nSupport'} kind="danger"/><Box x={40} y={602 + shift} width={104} label="Booking Detail"/>
  </svg><p>* Booking Detail should be called after 5 seconds elapsed</p><p>* Hold Booking will be decided from Review response</p></div>;
}

export default function BookingFlowPage() {
  return <PortalFrame><div className="booking-flow-page"><div className="booking-kicker">INTEGRATION GUIDE</div><h1>Booking Flow</h1><div className="booking-diagrams"><Diagram ssr={false}/><Diagram ssr/></div></div></PortalFrame>;
}
