import type { Field, GlobalConfig } from 'payload'

import { valueIconOptions } from '../content/value-icons'
import { contentGlobalAccess, group, longText, text, titledItems } from './fields'

const valueIcon: Field = {
  name: 'icon',
  type: 'select',
  options: [...valueIconOptions],
  admin: { description: 'Drawn beside the value. Leave empty to show its number instead.' },
}

export const MissionVisionPage: GlobalConfig = {
  slug: 'mission-vision-page',
  label: 'Mission and vision page',
  admin: { group: 'Pages' },
  access: contentGlobalAccess,
  fields: [
    group('hero', [text('label'), text('title'), longText('intro')]),
    group('mission', [text('title'), longText('body')]),
    group('vision', [text('title'), longText('body')]),
    group('values', [text('title'), titledItems('items', [valueIcon])]),
  ],
}
