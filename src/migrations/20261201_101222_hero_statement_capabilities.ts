import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`home_page_capabilities_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`icon\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home_page\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_page_capabilities_items_order_idx\` ON \`home_page_capabilities_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_page_capabilities_items_parent_id_idx\` ON \`home_page_capabilities_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`home_page_capabilities_items_locales\` (
  	\`title\` text,
  	\`body\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home_page_capabilities_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`home_page_capabilities_items_locales_locale_parent_id_unique\` ON \`home_page_capabilities_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_page_capabilities_items_locales_parent_id_idx\` ON \`home_page_capabilities_items_locales\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`hero_title_highlight\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`capabilities_label\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`capabilities_title\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`capabilities_intro\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`home_page_capabilities_items\`;`)
  await db.run(sql`DROP TABLE \`home_page_capabilities_items_locales\`;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`hero_title_highlight\`;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`capabilities_label\`;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`capabilities_title\`;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`capabilities_intro\`;`)
}
