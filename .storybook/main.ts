import type { StorybookConfig } from '@storybook/angular';

const config: StorybookConfig = {
  stories: [
    '../projects/socle-ui/docs/*.mdx',
    '../projects/socle-ui/**/*.stories.ts',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/angular', options: {} },
  staticDirs: [{ from: '../projects/socle-ui/assets', to: '/assets' }],
  core: { disableTelemetry: true },
  docs: { defaultName: 'Documentation' },
};

export default config;
