const { withGradleProperties } = require('@expo/config-plugins');

module.exports = function withJvmArgs(config) {
  return withGradleProperties(config, (config) => {
    const existingIndex = config.modResults.findIndex(
      (prop) => prop.type === 'property' && prop.key === 'org.gradle.jvmargs'
    );
    const jvmVal = '-Xmx4096m -XX:MaxMetaspaceSize=1024m';

    if (existingIndex > -1) {
      config.modResults[existingIndex].value = jvmVal;
    } else {
      config.modResults.push({
        type: 'property',
        key: 'org.gradle.jvmargs',
        value: jvmVal,
      });
    }
    return config;
  });
};
