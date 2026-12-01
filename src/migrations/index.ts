import * as migration_20261201_014951_initial from './20261201_014951_initial';
import * as migration_20261201_075945_values_icon from './20261201_075945_values_icon';
import * as migration_20261201_095408_who_we_are_why_partner from './20261201_095408_who_we_are_why_partner';
import * as migration_20261201_101222_hero_statement_capabilities from './20261201_101222_hero_statement_capabilities';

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
    name: '20261201_101222_hero_statement_capabilities'
  },
];
