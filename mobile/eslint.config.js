// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    // Icons that stand for "AI" everywhere else. See DESIGN_RULES.md.
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@tabler/icons-react-native'],
              importNamePattern: 'Spark|Wand|^IconStars|Magic|IconBrain|IconRobot|^IconAi',
              message: 'No sparkle, wand, brain or robot icons. See DESIGN_RULES.md.',
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ["dist/*"],
  }
]);
