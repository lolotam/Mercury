import { notFound } from 'next/navigation'

import { CapabilitiesChapter } from '@/components/home/CapabilitiesChapter'
import { ContactChapter } from '@/components/home/ClosingChapters'
import { HeroChapter, PurposeChapter, ReachChapter, WhoWeAreChapter } from '@/components/home/IntroChapters'
import { PartnersChapter } from '@/components/home/PartnersChapter'
import { StoryDriver } from '@/components/motion/StoryDriver'
import {
  getHomeAboutImage,
  getHomeContent,
  getMissionVisionContent,
  getPartners,
  getSiteSettings,
} from '@/content/queries'
import { isEnabledLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/get-dictionary'
import { distinct } from '@/stage/geo'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isEnabledLocale(locale)) notFound()

  const [content, aboutImage, missionVision, settings, partners] = await Promise.all([
    getHomeContent(locale),
    getHomeAboutImage(locale),
    getMissionVisionContent(locale),
    getSiteSettings(locale),
    getPartners(locale),
  ])
  const dictionary = getDictionary(locale)
  const countries = distinct(partners.map((partner) => partner.country))

  const chapterLinks = (Object.keys(dictionary.chapters) as (keyof typeof dictionary.chapters)[]).map(
    (id) => ({ id, label: dictionary.chapters[id] }),
  )

  return (
    <>
      <HeroChapter locale={locale} content={content.hero} />
      <WhoWeAreChapter
        locale={locale}
        content={content.about}
        numbers={content.numbers}
        stats={settings.stats}
        countryCount={countries.length}
        image={aboutImage}
      />
      <CapabilitiesChapter content={content.capabilities} />
      <ReachChapter content={content.reach} countries={countries} labels={dictionary.reach} />
      <PartnersChapter content={content.partners} partners={partners} />
      <PurposeChapter locale={locale} content={content.purpose} missionVision={missionVision} />
      <ContactChapter content={content.contact} settings={settings} dictionary={dictionary} />
      <StoryDriver story="home" chapterLinks={chapterLinks} navigationLabel={dictionary.nav.chapters} />
    </>
  )
}
