const { withAndroidStyles } = require('@expo/config-plugins');

module.exports = function withAndroidEdgeToEdgeCompat(config) {
  return withAndroidStyles(config, (config) => {
    const styles = config.modResults;
    const appTheme = styles.resources?.style?.find?.((s) => s?.$?.name === 'AppTheme');

    if (appTheme?.item) {
      appTheme.item = appTheme.item.filter((item) => {
        const name = item?.$?.name;
        return (
          name !== 'android:statusBarColor' &&
          name !== 'android:navigationBarColor' &&
          name !== 'android:navigationBarDividerColor'
        );
      });
    }
    return config;
  });
};
