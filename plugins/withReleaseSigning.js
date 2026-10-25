const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      let buildGradle = config.modResults.contents;
      if (!buildGradle.includes('keyAlias "release-alias"')) {
        const signingConfig = `
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
        release {
            storeFile file(System.getenv("RELEASE_STORE_FILE") ?: "../../../release.keystore")
            storePassword "${process.env.KEYSTORE_PASSWORD || 'galazio123'}"
            keyAlias "release-alias"
            keyPassword "${process.env.KEYSTORE_PASSWORD || 'galazio123'}"
        }
    }`;
        buildGradle = buildGradle.replace(/signingConfigs\s*\{[\s\S]*?debug\s*\{[\s\S]*?\}\s*\}/, signingConfig);
      }
      buildGradle = buildGradle.replace(
        /release\s*\{\s*\/\/ Caution![\s\S]*?signingConfig signingConfigs\.debug/,
        'release {\n            signingConfig signingConfigs.release'
      );
      config.modResults.contents = buildGradle;
    }
    return config;
  });
};
