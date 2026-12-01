import * as migration_20261201_014951_initial from './20261201_014951_initial';
import * as migration_20261201_075945_values_icon from './20261201_075945_values_icon';

export const migrations = [
  {
    up: migration_20261201_014951_initial.up,
    down: migration_20261201_014951_initial.down,
    name: '20261201_014951_initial',
  },
  {
    up: migration_20261201_075945_values_icon.up,
    down: migration_20261201_075945_values_icon.down,
    name: '20261201_075945_values_icon'
  },
];
