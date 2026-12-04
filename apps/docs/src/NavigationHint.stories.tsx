import type { Meta, StoryObj } from '@storybook/react-vite';
import { NavigationHint } from '@mds/react';
const meta = {
  title: 'TV/Components/Navigation Hint', component: NavigationHint, tags: ['autodocs'],
  args: { text: 'Press DOWN to explore packages' },
  parameters: { docs: { description: { component: 'Informational prompt from Prototypes Navigation Hint 104:472. The original two chevrons follow the exact staggered opacity and translation tracks in the Navigation Hint component: play for 2 seconds, hold the final pose for 3 seconds, then repeat together. Reduced motion shows the resting pose. This element is not focusable.' } } },
} satisfies Meta<typeof NavigationHint>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
