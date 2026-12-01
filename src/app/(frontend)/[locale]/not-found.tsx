import { ArrowLink } from '@/components/ui/ArrowLink'
import { defaultLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/get-dictionary'

export default function NotFound() {
  const { notFound } = getDictionary(defaultLocale)

  return (
    <section className="chapter__panel items-center">
      <div className="shell">
        <h1 className="display-lg">{notFound.title}</h1>
        <p className="lead mt-4">{notFound.body}</p>
        <div className="mt-8">
          <ArrowLink href={`/${defaultLocale}`} variant="primary">
            {notFound.home}
          </ArrowLink>
        </div>
      </div>
    </section>
  )
}
