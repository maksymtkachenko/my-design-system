import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn, userEvent } from 'storybook/test';
import { TVButton, TVInputField, TVKeyboardPanel, TVOnScreenKeyboard, useTVKeyboardForm } from '@mds/react';
import type { TVOnScreenKeyboardProps } from '@mds/react';
import '@fontsource/plus-jakarta-sans/600.css';
import behavior from '../../../docs/components/TVOnScreenKeyboard.md?raw';
import formContract from '../../../docs/components/TVKeyboardForm.md?raw';
import './TVOnScreenKeyboard.stories.css';

function KeyboardExample({ updateArgs, ...args }: TVOnScreenKeyboardProps & {
  updateArgs: (args: Partial<TVOnScreenKeyboardProps>) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState('');
  const [active, setActive] = useState(Boolean(args.autoFocus));
  const form = useTVKeyboardForm({
    fields: [{ id: 'email', value: args.value, domainSuggestions: args.domainSuggestions }],
    initiallyOpen: args.autoFocus, dismissKeys: args.dismissKeys,
    onChange: (_id, value, selection) => { updateArgs({ value, selection }); args.onChange(value, selection); },
    onFieldSubmit: (_id, value) => { setResult(`Submitted: ${value}`); args.onSubmit?.(value); },
    onDismiss: () => { setResult('Dismiss requested'); args.onDismiss?.(); },
  });
  const fieldProps = form.getInputProps('email');
  useEffect(() => {
    const surface = preview.current?.closest('.testing-stage') ?? preview.current;
    const enterPreview = (event: Event) => {
      event.preventDefault();
      if (!active) { setActive(true); input.current?.focus(); }
    };
    const leavePreview = (event: PointerEvent) => {
      if (event.target instanceof Node && !surface?.contains(event.target)) {
        setActive(false);
        form.dismiss();
      }
    };
    surface?.addEventListener('pointerdown', enterPreview);
    document.addEventListener('pointerdown', leavePreview);
    return () => {
      surface?.removeEventListener('pointerdown', enterPreview);
      document.removeEventListener('pointerdown', leavePreview);
    };
  }, [active]);
  return <div className="keyboard-story" ref={preview} data-tv-active={active}
    onPointerDown={event => {
      event.preventDefault();
      if (!active) { setActive(true); input.current?.focus(); }
    }}
    onFocusCapture={() => setActive(true)}
    onBlur={event => {
      form.scopeProps.onBlur(event);
      if (!event.currentTarget.contains(event.relatedTarget)) setActive(false);
    }}>
      <TVInputField {...fieldProps} ref={element => {
        input.current = element;
        if (typeof fieldProps.ref === 'function') fieldProps.ref(element);
      }} label="Email" type="text"
        selection={args.selection ?? fieldProps.selection}
        caretPosition={args.selection?.end ?? fieldProps.caretPosition}
        onKeyDown={event => {
          fieldProps.onKeyDown?.(event);
          if (event.key === 'Escape' && !form.open) setActive(false);
        }}
        onSelect={event => {
          fieldProps.onSelect?.(event);
          const selection = { start: event.currentTarget.selectionStart ?? 0, end: event.currentTarget.selectionEnd ?? 0 };
          if (selection.start !== args.selection?.start || selection.end !== args.selection?.end) updateArgs({ selection });
        }} />
    <TVKeyboardPanel open={form.open}>
    <TVOnScreenKeyboard {...args} {...form.keyboardProps} key={form.keyboardKey}
      selection={args.selection ?? form.keyboardProps.selection}
      onKeyDown={event => {
        args.onKeyDown?.(event);
        if (event.key === 'Tab') event.preventDefault();
      }}
      onChange={(value, selection) => {
        form.keyboardProps.onChange(value, selection);
      }}
      onSelectionChange={selection => {
        updateArgs({ selection });
        form.keyboardProps.onSelectionChange?.(selection);
        args.onSelectionChange?.(selection);
      }}
      />
    </TVKeyboardPanel>
    <output aria-live="polite">{result}</output>
  </div>;
}

const meta = {
  title: 'TV/Components/On Screen Keyboard',
  component: TVOnScreenKeyboard,
  tags: ['autodocs'],
  args: {
    value: '', disabled: false, autoFocus: false,
    domainSuggestions: ['@gmail.com', '@ymail.com', '@hotmail.com'],
    dismissKeys: ['Escape', 'BrowserBack', 'b', 'B'],
    onChange: fn(), onSubmit: fn(), onDismiss: fn(), onSelectionChange: fn(),
  },
  argTypes: { selection: { control: 'object' }, domainSuggestions: { control: 'object' } },
  render: function Story(args, context) {
    const [, updateArgs] = useArgs<TVOnScreenKeyboardProps>();
    return <KeyboardExample {...args} autoFocus={context.viewMode === 'story' && args.autoFocus} updateArgs={updateArgs} />;
  },
  parameters: { docs: { description: { component: `${behavior}\n\n${formContract}` } } },
} satisfies Meta<typeof TVOnScreenKeyboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Focused: Story = { args: { autoFocus: true } };
export const Prefilled: Story = { args: { value: 'max@old.com' } };
export const SelectedRange: Story = { args: { value: 'max@example.com', selection: { start: 0, end: 3 } } };
export const Disabled: Story = { args: { value: 'max@example.com', disabled: true, autoFocus: true },
  render: args => <TVKeyboardPanel open><TVOnScreenKeyboard {...args} autoFocus={false} /></TVKeyboardPanel> };
export const WithoutSuggestions: Story = { args: { domainSuggestions: [] } };
function MultipleFieldsExample() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [result, setResult] = useState('');
  const next = useRef<HTMLButtonElement>(null);
  const form = useTVKeyboardForm({
    fields: [
      { id: 'account-email', value: values.email },
      { id: 'account-password', value: values.password, domainSuggestions: [] },
    ],
    dismissKeys: ['Escape', 'BrowserBack', 'b', 'B'],
    completionFocusRef: next,
    onChange: (id, value) => setValues(current => ({ ...current, [id === 'account-email' ? 'email' : 'password']: value })),
    onComplete: () => setResult('All fields completed'),
  });
  return <div {...form.scopeProps} className="keyboard-story" data-tv-active={form.open}
    onPointerDown={event => {
      // Clicking enters TV interaction; the keyboard itself remains keyboard-only.
      if (!form.open && event.target instanceof HTMLElement && !event.target.closest('button')) {
        event.preventDefault();
        event.currentTarget.querySelector<HTMLInputElement>(`input[id="${form.activeFieldId}"]`)?.focus();
      }
    }}>
    <TVInputField {...form.getInputProps('account-email')} label="Email" />
    <TVInputField {...form.getInputProps('account-password')} label="Password" type="password" />
    <TVKeyboardPanel open={form.open}>
      <TVOnScreenKeyboard {...form.keyboardProps} key={form.keyboardKey} />
    </TVKeyboardPanel>
    <TVButton ref={next} label="Continue" onClick={() => setResult('Continue activated')} />
    <output aria-live="polite">{result}</output>
  </div>;
}

export const MultipleFields: Story = {
  render: () => <MultipleFieldsExample />,
  parameters: { docs: { description: { story: 'Reusable v1 form API: Email → Password without closing OSK; final Submit closes OSK and focuses Continue. Submit keeps its arrow icon.' } } },
};
export const Symbols: Story = { args: { autoFocus: true }, play: async ({ canvas }) => {
  canvas.getByRole('button', { name: /^Numbers and symbols$/ }).focus();
  await userEvent.keyboard('{Enter}');
} };
export const Shifted: Story = { args: { autoFocus: true }, play: async ({ canvas }) => {
  canvas.getByRole('button', { name: /^Shift$/ }).focus();
  await userEvent.keyboard('{Enter}');
} };
