import type { SiteSettingsContent } from '@/content/types'
import type { Dictionary } from '@/i18n/dictionaries/en'

/**
 * Details the owner has not supplied yet show as a marked placeholder while
 * the site is being prepared, and are simply left out in production unless
 * NEXT_PUBLIC_SHOW_PLACEHOLDERS is set.
 */
const showPlaceholders =
  process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === 'true' || process.env.NODE_ENV !== 'production'

interface ContactDetailsProps {
  settings: SiteSettingsContent
  labels: Dictionary['contact']
}

function Detail({ heading, pending, children }: { heading: string; pending: string; children?: React.ReactNode }) {
  if (!children && !showPlaceholders) return null

  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-[0.14em] opacity-70">{heading}</dt>
      <dd className="mt-1">{children || <span className="pending">{pending}</span>}</dd>
    </div>
  )
}

export function ContactDetails({ settings, labels }: ContactDetailsProps) {
  const { address, contact } = settings

  return (
    <dl className="grid gap-5">
      <div>
        <dt className="text-xs font-bold uppercase tracking-[0.14em] opacity-70">{labels.addressHeading}</dt>
        <dd className="mt-1">
          <address className="not-italic leading-relaxed">
            {address.line1}
            <br />
            {address.line2}
            <br />
            {[address.poBox, address.postalCode].filter(Boolean).join(', ')}
            <br />
            {address.country}
          </address>
        </dd>
      </div>

      <Detail heading={labels.phoneHeading} pending={labels.pending}>
        {contact.phone && (
          <a className="underline-offset-4 hover:underline" href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>
            {contact.phone}
          </a>
        )}
      </Detail>
      <Detail heading={labels.emailHeading} pending={labels.pending}>
        {contact.email && (
          <a className="underline-offset-4 hover:underline" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        )}
      </Detail>
      <Detail heading={labels.hoursHeading} pending={labels.pending}>
        {contact.hours}
      </Detail>
    </dl>
  )
}
