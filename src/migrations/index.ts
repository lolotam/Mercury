import * as migration_20261201_014951_initial from './20261201_014951_initial';
import * as migration_20261201_075945_values_icon from './20261201_075945_values_icon';
import * as migration_20261201_095408_who_we_are_why_partner from './20261201_095408_who_we_are_why_partner';
import * as migration_20261201_101222_hero_statement_capabilities from './20261201_101222_hero_statement_capabilities';
import * as migration_20261201_105148_remove_why_partner from './20261201_105148_remove_why_partner';
import * as migration_20261201_105437_remove_hero_secondary_button from './20261201_105437_remove_hero_secondary_button';
import * as migration_20261201_134236_hero_slogan_statement from './20261201_134236_hero_slogan_statement';
import * as migration_20261201_135500_add_alinter_partner from './20261201_135500_add_alinter_partner';
import * as migration_20261203_120000_about_statement_brand_count from './20261203_120000_about_statement_brand_count';
import * as migration_20261207_120000_business_development_text from './20261207_120000_business_development_text';

export const migrations = [
  {
    up: migration_20261201_014951_initial.up,
    down: migration_20261201_014951_initial.down,
    name: '20261201_014951_initial',
  },
  {
    up: migration_20261201_075945_values_icon.up,
    down: migration_20261201_075945_values_icon.down,
    name: '20261201_075945_values_icon',
  },
  {
    up: migration_20261201_095408_who_we_are_why_partner.up,
    down: migration_20261201_095408_who_we_are_why_partner.down,
    name: '20261201_095408_who_we_are_why_partner',
  },
  {
    up: migration_20261201_101222_hero_statement_capabilities.up,
    down: migration_20261201_101222_hero_statement_capabilities.down,
    name: '20261201_101222_hero_statement_capabilities',
  },
  {
    up: migration_20261201_105148_remove_why_partner.up,
    down: migration_20261201_105148_remove_why_partner.down,
    name: '20261201_105148_remove_why_partner',
  },
  {
    up: migration_20261201_105437_remove_hero_secondary_button.up,
    down: migration_20261201_105437_remove_hero_secondary_button.down,
    name: '20261201_105437_remove_hero_secondary_button',
  },
  {
    up: migration_20261201_134236_hero_slogan_statement.up,
    down: migration_20261201_134236_hero_slogan_statement.down,
    name: '20261201_134236_hero_slogan_statement',
  },
  {
    up: migration_20261201_135500_add_alinter_partner.up,
    down: migration_20261201_135500_add_alinter_partner.down,
    name: '20261201_135500_add_alinter_partner',
  },
  {
    up: migration_20261203_120000_about_statement_brand_count.up,
    down: migration_20261203_120000_about_statement_brand_count.down,
    name: '20261203_120000_about_statement_brand_count',
  },
  {
    up: migration_20261207_120000_business_development_text.up,
    down: migration_20261207_120000_business_development_text.down,
    name: '20261207_120000_business_development_text',
  },
];
