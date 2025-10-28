import type { Preview } from '@storybook/react';
import '../src/index.css';

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'dark',
      values: [
        {
          name: 'dark',
          value: 'linear-gradient(135deg, #0f172a 0%, #581c87 50%, #0f172a 100%)',
        },
        {
          name: 'darker',
          value: '#020617',
        },
        {
          name: 'slate',
          value: '#1e293b',
        },
      ],
    },
  },
};

export default preview;
