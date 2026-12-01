import type { GlobalConfig } from 'payload'

import { optionalHttpUrl } from '../lib/validate-url'
import { contentGlobalAccess, group, text } from './fields'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: contentGlobalAccess,
  fields: [
    { name: 'brandName', type: 'text' },
    { name: 'legalName', type: 'text' },
    text('tagline'),
    {
      name: 'foundedYear',
      type: 'text',
      admin: { description: 'Leave empty until confirmed. Empty fields are hidden on the site.' },
    },
    group('address', [
      text('line1'),
      text('line2'),
      text('poBox', 'P.O. box'),
      { name: 'postalCode', type: 'text' },
      text('country'),
    ]),
    group('contact', [
      { name: 'phone', type: 'text' },
      { name: 'email', type: 'email' },
      text('hours', 'Working hours'),
    ]),
    group('socials', [
      { name: 'linkedin', type: 'text', validate: optionalHttpUrl },
      { name: 'instagram', type: 'text', validate: optionalHttpUrl },
      { name: 'facebook', type: 'text', validate: optionalHttpUrl },
      { name: 'x', type: 'text', label: 'X (Twitter)', validate: optionalHttpUrl },
    ]),
    group('stats', [
      {
        name: 'partnersCount',
        type: 'number',
        min: 0,
        admin: { description: 'Shown in the counters on the Home page.' },
      },
      { name: 'brandsCount', type: 'number', min: 0 },
    ]),
    {
      name: 'inquiryRecipient',
      type: 'email',
      label: 'Inquiry recipient email',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: {
        description:
          'Contact form submissions are emailed here when SMTP is configured. They are always saved under Inbox.',
      },
    },
  ],
}
