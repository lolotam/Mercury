import type { GlobalConfig } from 'payload'

import { contentGlobalAccess, group, longText, text, titledItems } from './fields'

export const MissionVisionPage: GlobalConfig = {
  slug: 'mission-vision-page',
  label: 'Mission and vision page',
  admin: { group: 'Pages' },
  access: contentGlobalAccess,
  fields: [
    group('hero', [text('label'), text('title'), longText('intro')]),
    group('mission', [text('title'), longText('body')]),
    group('vision', [text('title'), longText('body')]),
    group('values', [text('title'), titledItems('items')]),
  ],
}
