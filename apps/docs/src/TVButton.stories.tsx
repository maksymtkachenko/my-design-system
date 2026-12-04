import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TVButton } from '@mds/react';

const meta = {
  title: 'TV/Components/Button', component: TVButton, tags: ['autodocs'],
  args: { label: 'Button', disabled: false, onClick: fn() },
  parameters: { docs: { description: { component: 'TV Button from Figma 8518:1276. Height 70 px; horizontal padding 32 px; radius 6 px; Plus Jakarta Sans Medium 28 px. Focus uses the authored blue gradient, press adds a 34% black overlay, and disabled applies 35% opacity with an inside 2 px white stroke. Focus fades in and out over 100 ms. Activation fades into Pressed over 100 ms and releases over 150 ms, with a 100% to 98% to 100% scale over 200 ms total, while retaining keyboard focus. Repeated activation restarts the feedback; reduced motion skips it. Use keyboard focus, Enter, or Space to activate. The consuming TV application manages directional navigation and remote-event integration; physical TV validation is pending. Load Plus Jakarta Sans at weight 500 in the consumer.' } } },
} satisfies Meta<typeof TVButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Focused: Story = { play: async ({ canvas }) => { canvas.getByRole('button', { name: /^Button$/ }).focus(); } };
export const Pressed: Story = {
  decorators: [(Story) => <div className="tv-state-example" data-preview-state="pressed"><Story /></div>],
};
export const Disabled: Story = { args: { disabled: true } };

// Static state swatches reproduce the component-set order; the component itself
// has no public state prop. Default and Focused stories exercise real focus.
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => <div className="tv-button-states" aria-label="TV Button visual states">
    <div className="tv-state-example" data-preview-state="focused"><TVButton label="Button" aria-label="Focused Button sample" /></div>
    <div className="tv-state-example"><TVButton label="Button" aria-label="Default Button sample" /></div>
    <div className="tv-state-example" data-preview-state="pressed"><TVButton label="Button" aria-label="Pressed Button sample" /></div>
    <TVButton label="Button" aria-label="Disabled Button sample" disabled />
  </div>,
};
