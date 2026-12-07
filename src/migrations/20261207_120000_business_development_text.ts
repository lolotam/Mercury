import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

/*
 * The Business Development & Licensing capability describes its work in the owner's words.
 *
 * Default copy is only seeded into an empty database, so a row still holding exactly the old
 * default is changed here; text an editor has rewritten is left alone.
 */
const OLD_BODY =
  'Finding new products and partners for the region, and agreeing the licences that bring them here.'
const NEW_BODY = 'Strategic market access, brand positioning, go-to-market strategy and commercial excellence.'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(
    sql`UPDATE \`home_page_capabilities_items_locales\` SET \`body\` = ${NEW_BODY} WHERE \`body\` = ${OLD_BODY};`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(
    sql`UPDATE \`home_page_capabilities_items_locales\` SET \`body\` = ${OLD_BODY} WHERE \`body\` = ${NEW_BODY};`,
  )
}
