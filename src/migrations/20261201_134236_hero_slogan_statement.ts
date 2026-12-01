import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

/*
 * The hero's title becomes the company slogan, and the sentence that was the title moves
 * to a new line under it.
 *
 * Default copy is only seeded into an empty database, so a database that already holds the
 * old default title would keep showing it. Rows still holding exactly that default are
 * moved to the new arrangement here; a title an editor has rewritten is left alone.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`hero_statement\` text;`)
  await db.run(sql`
    UPDATE \`home_page_locales\`
    SET \`hero_title\` = 'One Partner.',
        \`hero_title_highlight\` = 'Every Gulf Market.',
        \`hero_statement\` = 'Connecting Global Pharmaceutical Innovation with the Kuwaiti & GCC Healthcare Markets'
    WHERE \`hero_title\` = 'Connecting Global Pharmaceutical Innovation with the'
      AND \`hero_title_highlight\` = 'Kuwaiti & GCC Healthcare Markets';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`
    UPDATE \`home_page_locales\`
    SET \`hero_title\` = 'Connecting Global Pharmaceutical Innovation with the',
        \`hero_title_highlight\` = 'Kuwaiti & GCC Healthcare Markets'
    WHERE \`hero_title\` = 'One Partner.'
      AND \`hero_title_highlight\` = 'Every Gulf Market.';`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`hero_statement\`;`)
}
