import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`home_page_why_partner_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`icon\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home_page\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_page_why_partner_items_order_idx\` ON \`home_page_why_partner_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_page_why_partner_items_parent_id_idx\` ON \`home_page_why_partner_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`home_page_why_partner_items_locales\` (
  	\`title\` text,
  	\`body\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home_page_why_partner_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`home_page_why_partner_items_locales_locale_parent_id_unique\` ON \`home_page_why_partner_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_page_why_partner_items_locales_parent_id_idx\` ON \`home_page_why_partner_items_locales\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`home_page\` ADD \`about_image_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`home_page_about_about_image_idx\` ON \`home_page\` (\`about_image_id\`);`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`why_partner_label\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`why_partner_title\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`why_partner_intro\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`numbers_label\`;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`numbers_title\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`home_page_why_partner_items\`;`)
  await db.run(sql`DROP TABLE \`home_page_why_partner_items_locales\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_home_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`INSERT INTO \`__new_home_page\`("id", "updated_at", "created_at") SELECT "id", "updated_at", "created_at" FROM \`home_page\`;`)
  await db.run(sql`DROP TABLE \`home_page\`;`)
  await db.run(sql`ALTER TABLE \`__new_home_page\` RENAME TO \`home_page\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`numbers_label\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` ADD \`numbers_title\` text;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`why_partner_label\`;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`why_partner_title\`;`)
  await db.run(sql`ALTER TABLE \`home_page_locales\` DROP COLUMN \`why_partner_intro\`;`)
}
