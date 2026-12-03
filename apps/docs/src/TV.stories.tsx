import type { Meta, StoryObj } from '@storybook/react-vite';
import { PlatformOverview } from './PlatformReference';

const meta = {
  title: 'TV/Overview', component: PlatformOverview,
  args: { platform: 'TV' },
  parameters: { foundation: true, controls: { disable: true } },
} satisfies Meta<typeof PlatformOverview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = {};
