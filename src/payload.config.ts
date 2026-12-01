import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { mkdirSync } from 'fs'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Brands } from './collections/Brands'
import { Inquiries } from './collections/Inquiries'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Partners } from './collections/Partners'
import { Users } from './collections/Users'
import { AboutPage } from './globals/AboutPage'
import { HomePage } from './globals/HomePage'
import { MissionVisionPage } from './globals/MissionVisionPage'
import { SiteSettings } from './globals/SiteSettings'
import { defaultLocale, locales } from './i18n/config'
import { migrations } from './migrations'
import { seedIfEmpty } from './seed'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseUrl = process.env.DATABASE_URL || 'file:./data/mercury.db'

/** SQLite creates its file but not the folder around it, so a fresh checkout would fail to start. */
function ensureDatabaseDirectory(url: string): void {
  const prefix = 'file:'
  if (!url.startsWith(prefix)) return
  mkdirSync(path.dirname(path.resolve(url.slice(prefix.length))), { recursive: true })
}

ensureDatabaseDirectory(databaseUrl)

/** Email is sent only when an SMTP host is configured; inquiries are stored either way. */
function buildEmailAdapter() {
  const host = process.env.SMTP_HOST
  if (!host) return undefined

  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER

  return nodemailerAdapter({
    defaultFromAddress: process.env.SMTP_FROM || 'no-reply@mercury-pharma.com',
    defaultFromName: 'Mercury International Co.',
    // A mail server that is down at boot must not stop the site from starting.
    skipVerify: true,
    transportOptions: {
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass: process.env.SMTP_PASS } : undefined,
    },
  })
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Mercury admin',
    },
  },
  collections: [Partners, Brands, News, Media, Inquiries, Users],
  globals: [SiteSettings, HomePage, AboutPage, MissionVisionPage],
  localization: {
    locales: locales.map(({ code, label, dir }) => ({ code, label, rtl: dir === 'rtl' })),
    defaultLocale,
    fallback: true,
  },
  editor: lexicalEditor(),
  email: buildEmailAdapter(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: databaseUrl,
    },
    // Development pushes the schema directly; production applies these on start.
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [],
  onInit: seedIfEmpty,
})
