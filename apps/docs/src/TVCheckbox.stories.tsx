import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TVCheckbox } from '@mds/react';
const meta = {
  title: 'TV/Components/Checkbox', component: TVCheckbox, tags: ['autodocs'],
  args: { label: 'Remember my User ID on this device', checked: true },
  render: function Example(args) {
    const [checked, setChecked] = useState(args.checked);
    return <TVCheckbox {...args} checked={checked} onChange={event => setChecked(event.target.checked)} />;
  },
  parameters: { docs: { description: { component: 'Checkbox Item from the Email screen. The checked state preserves the original 36 px SVG. Space or Enter toggles the native checkbox. Unchecked and keyboard focus appearances are implementation additions for interaction review.' } } },
} satisfies Meta<typeof TVCheckbox>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Checked: Story = {};
export const Unchecked: Story = { args: { checked: false } };
