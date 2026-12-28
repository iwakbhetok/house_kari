const path = require('path');

module.exports = {
  i18n: {
    locales: ['id', 'en', 'zh'],
    defaultLocale: 'en',
    localeDetection: false,
  },
  // Pick up translation edits in `next dev` without a restart.
  reloadOnPrerender: process.env.NODE_ENV === 'development',
  localePath: path.resolve('./public/locales'),
};
