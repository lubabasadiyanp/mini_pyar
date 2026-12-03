// The pyar theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in pyar.settings.json and the generated pyar.settings.ts;
// change them with `astryx experimental theme editor set pyar ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {pyarSettings} from './pyar.settings';

export const pyarTheme = defineTheme({
  extends: pyarSettings,
  name: 'pyar',
});
