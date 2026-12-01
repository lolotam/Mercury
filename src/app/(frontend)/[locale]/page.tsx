import { notFound } from 'next/navigation'

import { ContactChapter, NumbersChapter } from '@/components/home/ClosingChapters'
import { AboutChapter, HeroChapter, PurposeChapter, ReachChapter } from '@/components/home/IntroChapters'
import { PartnersChapter } from '@/components/home/PartnersChapter'
import { ServicesChapter } from '@/components/home/ServicesChapter'
import { StoryDriver } from '@/components/motion/StoryDriver'
import {
  getAboutContent,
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

  const [content, about, missionVision, settings, partners] = await Promise.all([
    getHomeContent(locale),
    getAboutContent(locale),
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
      <AboutChapter locale={locale} content={content.about} />
      <ServicesChapter content={about.services} />
      <ReachChapter content={content.reach} countries={countries} labels={dictionary.reach} />
      <PartnersChapter content={content.partners} partners={partners} dictionary={dictionary} />
      <NumbersChapter content={content.numbers} stats={settings.stats} countryCount={countries.length} />
      <PurposeChapter locale={locale} content={content.purpose} missionVision={missionVision} />
      <ContactChapter content={content.contact} settings={settings} dictionary={dictionary} />
      <StoryDriver story="home" chapterLinks={chapterLinks} navigationLabel={dictionary.nav.chapters} />
    </>
  )
}
