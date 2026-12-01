import { InquiryForm } from '@/components/contact/InquiryForm'
import { ContactDetails } from '@/components/layout/ContactDetails'
import { Chapter } from '@/components/ui/Chapter'
import type { HomeContent, SiteSettingsContent } from '@/content/types'
import type { Dictionary } from '@/i18n/dictionaries/en'

interface ContactChapterProps {
  content: HomeContent['contact']
  settings: SiteSettingsContent
  dictionary: Dictionary
}

export function ContactChapter({ content, settings, dictionary }: ContactChapterProps) {
  return (
    <Chapter id="contact" mode="flow" labelledBy="contact-title" panelClassName="items-center">
      <div className="shell grid gap-10 desk:grid-cols-[0.9fr_1.1fr] desk:gap-16">
        <div>
          <p className="eyebrow" data-reveal>
            {content.label}
          </p>
          <h2 id="contact-title" className="display-lg mt-5" data-reveal>
            {content.title}
          </h2>
          <p className="lead mt-5 max-w-[32rem]" data-reveal>
            {content.body}
          </p>
          <div className="mt-8" data-reveal>
            <ContactDetails settings={settings} labels={dictionary.contact} />
          </div>
        </div>
        <div data-reveal>
          <InquiryForm labels={dictionary.form} />
        </div>
      </div>
    </Chapter>
  )
}
