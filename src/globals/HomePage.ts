import type { GlobalConfig } from 'payload'

import { contentGlobalAccess, group, longText, text } from './fields'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: 'Pages' },
  access: contentGlobalAccess,
  fields: [
    group('hero', [
      text('eyebrow'),
      text('title'),
      longText('subtitle'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
    ]),
    group('about', [text('label'), text('title'), longText('body'), text('cta', 'Link text')]),
    group('reach', [text('label'), text('title'), longText('body')], 'Global reach'),
    group('partners', [text('label'), text('title'), longText('body')]),
    group('numbers', [
      text('label'),
      text('title'),
      text('partnersLabel'),
      text('brandsLabel'),
      text('countriesLabel'),
    ]),
    group('purpose', [text('label'), text('title'), text('cta', 'Link text')], 'Mission and vision'),
    group('contact', [text('label'), text('title'), longText('body')]),
  ],
}
