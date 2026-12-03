import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

/*
 * The "Who we are" heading on Home becomes a statement of what the company does, the
 * Regulatory Affairs capability names the work it covers, and the brand count rises from
 * 60 to 120.
 *
 * Default copy is only seeded into an empty database, so a database that already holds the
 * old defaults would keep showing them. Rows still holding exactly an old default are
 * changed here; a value an editor has set is left alone.
 */
const OLD_TITLE = 'The link between global manufacturers and the Gulf’s healthcare providers.'
const NEW_TITLE =
  'Mercury International Company is an integrated pharmaceutical distribution, regulatory, commercialization, and medical promotion company based in Kuwait.'
const OLD_REGULATORY =
  'Preparing registration files and following them through with the health authorities in each market.'
const NEW_REGULATORY =
  'Our team works with the health authorities across Kuwait and the GCC on registration, renewals, pricing, pharmacovigilance and import permits.'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(
    sql`UPDATE \`home_page_locales\` SET \`about_title\` = ${NEW_TITLE} WHERE \`about_title\` = ${OLD_TITLE};`,
  )
  await db.run(
    sql`UPDATE \`home_page_capabilities_items_locales\` SET \`body\` = ${NEW_REGULATORY} WHERE \`body\` = ${OLD_REGULATORY};`,
  )
  await db.run(sql`UPDATE \`site_settings\` SET \`stats_brands_count\` = 120 WHERE \`stats_brands_count\` = 60;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(
    sql`UPDATE \`home_page_locales\` SET \`about_title\` = ${OLD_TITLE} WHERE \`about_title\` = ${NEW_TITLE};`,
  )
  await db.run(
    sql`UPDATE \`home_page_capabilities_items_locales\` SET \`body\` = ${OLD_REGULATORY} WHERE \`body\` = ${NEW_REGULATORY};`,
  )
  await db.run(sql`UPDATE \`site_settings\` SET \`stats_brands_count\` = 60 WHERE \`stats_brands_count\` = 120;`)
}
