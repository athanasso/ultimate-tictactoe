const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const KEEP_BLOCK = `
# --- Release keep rules (withProguardRules) ---
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class expo.modules.** { *; }
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.android.gms.common.** { *; }
-dontwarn com.google.android.gms.**
-keep class com.revenuecat.purchases.** { *; }
-dontwarn com.revenuecat.purchases.**
-keepclasseswithmembernames class * {
    native <methods>;
}
# --- end release keep rules ---
`;

module.exports = function withProguardRules(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const rulesPath = path.join(config.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      if (!fs.existsSync(rulesPath)) return config;

      let contents = fs.readFileSync(rulesPath, 'utf8');
      if (!contents.includes('withProguardRules')) {
        contents = `${contents.trimEnd()}\n${KEEP_BLOCK}\n`;
        fs.writeFileSync(rulesPath, contents, 'utf8');
      }
      return config;
    },
  ]);
};
