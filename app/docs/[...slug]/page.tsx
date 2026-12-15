import { notFound } from 'next/navigation';
import { PortalFrame } from '@/components/portal-nav';
import { docs } from '@/lib/docs';

export function generateStaticParams() { return Object.keys(docs).map(key => ({ slug: key.split('/') })); }
export default async function DocsPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params; const doc = docs[slug.join('/')]; if (!doc) notFound();
  return <PortalFrame><div className="breadcrumbs">DOCUMENTATION / {slug.join(' / ').toUpperCase()}</div><div className="doc-heading"><span className="eyebrow"><span className="eyebrow-dot"/> FLIGHTS API</span><h1>{doc.title}</h1><p className="doc-lead">{doc.intro}</p></div><div className="doc-layout doc-layout-wide"><article>{doc.sections.map((section, i) => <section className="doc-section" key={section.title} id={`section-${i}`}><h2>{section.title}</h2><p>{section.text}</p>{section.table && <div className="doc-table-wrap" role="region" aria-label={`${section.title} table`} tabIndex={0}><table className="doc-table"><thead><tr>{section.table.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{section.table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>}{section.links && <div className="doc-links">{section.links.map(([name, url]) => <a key={url} href={url}>{name} →</a>)}</div>}</section>)}</article></div></PortalFrame>;
}
