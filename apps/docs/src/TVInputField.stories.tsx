import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TVInputField } from '@mds/react';
import formContract from '../../../docs/components/TVKeyboardForm.md?raw';
const meta = {
  title: 'TV/Components/Input Field', component: TVInputField, tags: ['autodocs'],
  args: { label: 'Email', value: '', type: 'email', inputMode: 'email' },
  render: function Example(args) {
    const [value, setValue] = useState(args.value);
    return <div style={{ width: 835 }}><TVInputField {...args} value={value} onChange={event => setValue(event.target.value)} /></div>;
  },
  parameters: { docs: { description: { component: `TV input with the authored 150 ms focus transition. Native input works independently; OSK integration uses the shared v1 contract below.\n\n${formContract}` } } },
} satisfies Meta<typeof TVInputField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Focused: Story = { play: async ({ canvas }) => { canvas.getByRole('textbox', { name: 'Email' }).focus(); } };
