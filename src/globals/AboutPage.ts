import type { GlobalConfig } from 'payload'

import { contentGlobalAccess, group, longText, text, titledItems } from './fields'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About page',
  admin: { group: 'Pages' },
  access: contentGlobalAccess,
  fields: [
    group('hero', [text('label'), text('title'), longText('intro')]),
    group('story', [
      text('title'),
      { name: 'paragraphs', type: 'array', fields: [longText('text')] },
    ]),
    group('services', [text('title'), titledItems('items')]),
    group('location', [text('title'), longText('body')]),
    group('cta', [text('title'), longText('body'), text('button')], 'Call to action'),
  ],
}
