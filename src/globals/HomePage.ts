import type { Field, GlobalConfig } from 'payload'

import { lineIconOptions } from '../content/line-icons'
import { contentGlobalAccess, group, longText, text, titledItems } from './fields'

const aboutImage: Field = {
  name: 'image',
  type: 'upload',
  relationTo: 'media',
  admin: { description: 'Shown beside the text. Leave empty to use the built-in warehouse photo.' },
}

const iconField: Field = {
  name: 'icon',
  type: 'select',
  options: [...lineIconOptions],
  admin: { description: 'Drawn at the top of the card. Leave empty for no icon.' },
}

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: 'Pages' },
  access: contentGlobalAccess,
  fields: [
    group('hero', [
      text('eyebrow'),
      text('title'),
      text('titleHighlight', 'Title ending (in colour)'),
      longText('subtitle'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
    ]),
    group(
      'about',
      [text('label'), text('title'), longText('body'), text('cta', 'Link text'), aboutImage],
      'Who we are',
    ),
    group(
      'numbers',
      [text('partnersLabel'), text('brandsLabel'), text('countriesLabel')],
      'Numbers (under Who we are)',
    ),
    group(
      'whyPartner',
      [text('label'), text('title'), longText('intro'), titledItems('items', [iconField])],
      'Why partner with us',
    ),
    group(
      'capabilities',
      [text('label'), text('title'), longText('intro'), titledItems('items', [iconField])],
      'Core capabilities',
    ),
    group('reach', [text('label'), text('title'), longText('body')], 'Global reach'),
    group('partners', [text('label'), text('title'), longText('body')]),
    group('purpose', [text('label'), text('title'), text('cta', 'Link text')], 'Mission and vision'),
    group('contact', [text('label'), text('title'), longText('body')]),
  ],
}
