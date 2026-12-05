import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TVButton, TVSpinner } from '@mds/react';
import usage from '../../../docs/components/TVSpinner.md?raw';

const meta = {
  title: 'TV/Components/Spinner Loader', component: TVSpinner, tags: ['autodocs'],
  args: { size: 'large', label: 'Loading', decorative: false },
  argTypes: { size: { control: 'radio', options: ['large', 'medium'] } },
  parameters: { docs: { description: { component: usage } } },
} satisfies Meta<typeof TVSpinner>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Large: Story = {};
export const Medium: Story = { args: { size: 'medium' } };
export const BothSizes: Story = { render: args => <div style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
  <TVSpinner {...args} size="large" label="Large loading indicator" />
  <TVSpinner {...args} size="medium" label="Medium loading indicator" />
</div> };
export const Decorative: Story = { args: { decorative: true } };
function LoadingExample() {
  const [loading, setLoading] = useState(true);
  return <div style={{ display: 'grid', justifyItems: 'center', gap: 32 }}>
    <div aria-busy={loading} style={{ display: 'grid', placeItems: 'center', width: 172, height: 172, color: 'white' }}>
      {loading ? <TVSpinner label="Loading content" /> : <span>Content ready</span>}
    </div>
    <TVButton label={loading ? 'Finish loading' : 'Start loading'} onClick={() => setLoading(current => !current)} />
  </div>;
}
export const LoadingLifecycle: Story = { render: () => <LoadingExample /> };
