import { notFound } from 'next/navigation';
import { docs } from '@/lib/docs';
import { PortalFrame } from '@/components/portal-nav';

export function generateStaticParams() { return Object.keys(docs).map(key => ({ slug: key.split('/') })); }
export default async function DocsPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params; const doc = docs[slug.join('/')]; if (!doc) notFound();
  return <PortalFrame><div className="breadcrumbs">DOCUMENTATION / {slug.join(' / ').toUpperCase()}</div><div className="doc-heading"><span className="eyebrow"><span className="eyebrow-dot"/> FLIGHTS API</span><h1>{doc.title}</h1><p className="doc-lead">{doc.intro}</p></div><div className="doc-layout"><article>{doc.sections.map((section, i) => <section className="doc-section" key={section.title} id={`section-${i}`}><h2>{section.title}</h2><p>{section.text}</p>{section.links && <div className="doc-links">{section.links.map(([name, url]) => <a key={url} href={url}>{name} →</a>)}</div>}</section>)}</article><aside className="doc-toc"><strong>ON THIS PAGE</strong>{doc.sections.map((s, i) => <a key={s.title} href={`#section-${i}`}>{s.title}</a>)}</aside></div></PortalFrame>;
}
