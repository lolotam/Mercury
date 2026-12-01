/** Interface text: labels, buttons and messages. Page copy lives in the CMS. */
export const en = {
  nav: {
    home: 'Home',
    about: 'About',
    missionVision: 'Mission & Vision',
    partners: 'Partners',
    contact: 'Contact',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    main: 'Main',
    chapters: 'Page sections',
    homeLink: 'Mercury International Co., home',
  },
  a11y: {
    skipToContent: 'Skip to content',
    opensInNewTab: '(opens in a new tab)',
  },
  chapters: {
    hero: 'Welcome',
    about: 'Who we are',
    capabilities: 'Capabilities',
    reach: 'Global reach',
    partners: 'Partners',
    purpose: 'Mission & vision',
    contact: 'Contact',
  },
  reach: {
    destination: 'The Gulf',
    countriesHeading: 'Partner countries',
  },
  contact: {
    addressHeading: 'Office',
    phoneHeading: 'Phone',
    emailHeading: 'Email',
    hoursHeading: 'Working hours',
  },
  form: {
    title: 'Send an inquiry',
    type: 'I am',
    types: {
      partnership: 'A manufacturer',
      supply: 'A healthcare provider',
      general: 'Something else',
    },
    name: 'Full name',
    company: 'Company',
    email: 'Email',
    phone: 'Phone',
    country: 'Country',
    message: 'Message',
    optional: 'optional',
    submit: 'Send inquiry',
    sending: 'Sending…',
    success: 'Thank you. Your inquiry has been received and we will reply by email.',
    sendAnother: 'Send another inquiry',
    errors: {
      invalid: 'Please check the highlighted fields.',
      'rate-limited': 'Too many inquiries from this connection. Please try again in a few minutes.',
      error: 'Your inquiry could not be sent. Please try again in a moment.',
      fields: {
        type: 'Choose one option.',
        name: 'Enter your name.',
        company: 'This company name is too long.',
        email: 'Enter a valid email address.',
        phone: 'This phone number is too long.',
        country: 'This country name is too long.',
        message: 'Write at least a short message (10 characters or more).',
      },
    },
  },
  footer: {
    company: 'Company',
    reach: 'Find us',
    rights: 'All rights reserved.',
  },
  notFound: {
    title: 'This page does not exist.',
    body: 'The address may be mistyped, or the page may have moved.',
    home: 'Back to home',
  },
}

export type Dictionary = typeof en
