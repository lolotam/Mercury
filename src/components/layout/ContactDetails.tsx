import type { SiteSettingsContent } from '@/content/types'
import type { Dictionary } from '@/i18n/dictionaries/en'

interface ContactDetailsProps {
  settings: SiteSettingsContent
  labels: Dictionary['contact']
}

function Detail({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-[0.14em] opacity-70">{heading}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}

export function ContactDetails({ settings, labels }: ContactDetailsProps) {
  const { address, contact } = settings

  return (
    <dl className="grid gap-5">
      <Detail heading={labels.addressHeading}>
        <address className="not-italic leading-relaxed">
          {address.line1}
          <br />
          {address.line2}
          <br />
          {[address.poBox, address.postalCode].filter(Boolean).join(', ')}
          <br />
          {address.country}
        </address>
      </Detail>

      <Detail heading={labels.phoneHeading}>
        {/* Left to right even on a right-to-left page, where the plus sign would otherwise jump to the end. */}
        <a
          dir="ltr"
          className="underline-offset-4 hover:underline"
          href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
        >
          {contact.phone}
        </a>
      </Detail>
      <Detail heading={labels.emailHeading}>
        <a className="underline-offset-4 hover:underline" href={`mailto:${contact.email}`}>
          {contact.email}
        </a>
      </Detail>
      <Detail heading={labels.hoursHeading}>{contact.hours}</Detail>
    </dl>
  )
}
