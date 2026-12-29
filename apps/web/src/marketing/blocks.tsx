// Marketing sections shared by several pages.
import { brand } from '@brand'
import { ButtonLink, CheckList, Container, FeatureGrid, Icon, Link, Screenshot, Section } from '../components/ui'
import type { SiteContent } from './content'

export function Showcase({ c }: { c: SiteContent }) {
  return (
    <Section id="product" eyebrow={c.showcase.eyebrow} title={c.showcase.title} tone="white">
      <div className="showcase">
        <Screenshot
          src="/screenshots/desk-dashboard.jpg"
          alt={c.showcase.deskAlt}
          caption={c.showcase.deskCaption}
          width={1122}
          height={812}
        />
        <div className="showcase-phones">
          <Screenshot
            src="/screenshots/portal-upload-en.jpg"
            alt={c.showcase.phoneAlt}
            caption={c.showcase.phoneCaption}
            width={750}
            height={1624}
            device="phone"
          />
          <Screenshot
            src="/screenshots/portal-upload-hi.jpg"
            alt={c.showcase.phoneHiAlt}
            caption={c.showcase.phoneHiCaption}
            width={375}
            height={812}
            device="phone"
          />
        </div>
      </div>
    </Section>
  )
}

export function PrintOptions({ c }: { c: SiteContent }) {
  return (
    <Section id="options" eyebrow={c.options.eyebrow} title={c.options.title}>
      <div className="ds-card pad-lg">
        <CheckList items={c.options.items} columns={2} />
      </div>
    </Section>
  )
}

export function UseCaseGrid({ c }: { c: SiteContent }) {
  return (
    <Section id="use-cases" eyebrow={c.useCasesSection.eyebrow} title={c.useCasesSection.title} tone="white">
      <ul className="grid grid-4" role="list">
        {c.useCases.map(u => (
          <li key={u.slug} className="ds-card feature use-case">
            <span className="icon-badge">
              <Icon name={u.icon} />
            </span>
            <h3>{u.name}</h3>
            <p>{u.short}</p>
            <Link href={`/use-cases/${u.slug}`} className="text-link" aria-label={`${c.useCasesSection.more}: ${u.name}`}>
              {c.useCasesSection.more} →
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Trust({ c }: { c: SiteContent }) {
  return (
    <Section id="security" eyebrow={c.trust.eyebrow} title={c.trust.title} tone="navy">
      <FeatureGrid items={c.trust.items} columns={4} />
      <p className="section-foot">
        <Link href="/security" className="text-link on-dark">
          {c.trust.link} →
        </Link>
      </p>
    </Section>
  )
}

export function PricingCards({ c }: { c: SiteContent; withCompare?: boolean; headingLevel?: 2 | 3 }) {
  return (
    <div className="ds-card pad-lg pricing-grid">
      <h3 className="h3">{c.pricing.title}</h3>
      <p>{c.pricing.payNote}</p>
      <p className="muted small">{c.pricing.footnote}</p>
    </div>
  )
}

export function CtaBand({ c }: { c: SiteContent }) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <Container>
        <h2 id="cta-title">{c.cta.title}</h2>
        <p>{c.cta.text}</p>
        <div className="hero-actions">
          <ButtonLink href="/dashboard" variant="light" size="lg" icon="monitor">
            {c.cta.primary}
          </ButtonLink>
          <ButtonLink href="/docs" variant="ghost" size="lg">
            {c.cta.secondary}
          </ButtonLink>
        </div>
        <p className="cta-meta">{c.hero.meta}</p>
      </Container>
    </section>
  )
}

export const brandName = brand.name
