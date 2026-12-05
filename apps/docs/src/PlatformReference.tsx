import libraries from '../../../figma/libraries.json';

export type Platform = 'Web' | 'App' | 'TV';
const repository = 'https://github.com/maksymtkachenko/my-design-system/blob/main/';
const libraryUrl = (library: string) => libraries.libraries.find(item => item.library === library)?.url;

const componentCoverage = [
  { id: 'tv-components-spinner-loader', platform: 'TV', name: 'Spinner Loader', status: 'React implementation; physical TV verification pending', source: 'packages/react/src/tv/TVSpinner.tsx', library: 'tv', node: '8575-630', note: 'Original 172px and 72px spinner assets with a coordinated six-second loop, accessible loading status and reduced-motion support. Import TVSpinner from @mds/react; the prototype owns loading state and placement.' },
  { id: 'tv-components-on-screen-keyboard', platform: 'TV', name: 'On Screen Keyboard', status: 'React implementation; physical TV verification pending', source: 'packages/react/src/tv/TVOnScreenKeyboard.tsx', library: 'tv', node: '8568-270', note: 'Email keyboard with directional focus, controlled text editing, and domain suggestions. Behavior specification and status are maintained in docs/components/TVOnScreenKeyboard.md and its sibling status JSON. Onboarding integration requires a separate request.' },
  { id: 'tv-components-input-field', platform: 'TV', name: 'Input Field', status: 'React implementation', source: 'packages/react/src/tv/TVInputField.tsx', library: 'tv', node: '8554-697', note: 'Accessible email input with the authored 150 ms outline, background, and floating-label focus transition. Native keyboard availability depends on the host platform.' },
  { id: 'tv-components-checkbox', platform: 'TV', name: 'Checkbox', status: 'React implementation', source: 'packages/react/src/tv/TVCheckbox.tsx', library: 'tv', figmaUrl: 'https://www.figma.com/design/zJgkYxTURYMKRkXpZ5YWMB', node: '97-227', note: 'Email-screen checkbox item with the original checked SVG. Unchecked and focus appearances are interaction additions; Enter and Space toggle the native input.' },
  { id: 'tv-components-navigation-hint', platform: 'TV', name: 'Navigation Hint', status: 'React implementation', source: 'packages/react/src/tv/NavigationHint.tsx', library: 'tv', figmaUrl: 'https://www.figma.com/design/zJgkYxTURYMKRkXpZ5YWMB', node: '104-472', note: 'Informational prompt from the Onboarding prototype. Original chevrons follow the authored 2-second motion timeline, followed by a 3-second rest. Not focusable; reduced motion stays static.' },
  { id: 'tv-components-button', platform: 'TV', name: 'Button', status: 'React implementation; TV device validation pending', source: 'packages/react/src/tv/TVButton.tsx', library: 'tv', node: '8518-1276', note: 'TV design with browser-driven focus and press states. Directional remote navigation belongs to the consuming TV application; physical TV validation is pending.' },
  { id: 'components-button', platform: 'Web', name: 'Button', status: 'Implemented in React', source: 'packages/react/src/Button.tsx', library: 'web', node: '475-66', note: 'Browser implementation with mouse, keyboard, focus, loading, and disabled states.' },
  { id: 'components-icon-button', platform: 'App', name: 'Icon Button', status: 'React interaction demo', source: 'packages/react/src/components/IconButton.tsx', library: 'app', note: 'Browser preview of a touch-oriented interaction. React Native implementation is not available; the exact Figma component mapping is not registered.' },
  { id: 'components-play-pause', platform: 'App', name: 'Play Pause', status: 'React interaction demo', source: 'packages/react/src/components/PlayPause.tsx', library: 'app', node: '6526-510', note: 'App design rendered in React for browser review. React Native implementation and device validation are pending.' },
  { id: 'components-rewind', platform: 'App', name: 'Rewind', status: 'React interaction demo', source: 'packages/react/src/components/Rewind.tsx', library: 'app', node: '6528-555', note: 'App design rendered in React for browser review. React Native implementation and device validation are pending.' },
] as const;

export function PlatformNotice({ storyId }: { storyId: string }) {
  const component = componentCoverage.find(item => storyId.startsWith(item.id + '--'));
  if (!component) return null;
  const figma = 'figmaUrl' in component ? component.figmaUrl : libraryUrl(component.library);
  return <aside className="platform-notice" aria-label="Platform and implementation status">
    <div><strong>{component.platform}</strong><span className="platform-status">{component.status}</span></div>
    <p>{component.note}</p>
    <nav aria-label="Component references">
      <a href={figma && `${figma}${'node' in component ? `?node-id=${component.node}` : ''}`} target="_blank" rel="noreferrer">{'figmaUrl' in component ? 'Figma design source' : `Figma ${component.platform} library`}</a>
      <a href={repository + component.source} target="_blank" rel="noreferrer">Implementation source</a>
    </nav>
  </aside>;
}

export function PlatformOverview({ platform }: { platform: Platform }) {
  const library = libraryUrl(platform.toLowerCase());
  const components = componentCoverage.filter(item => item.platform === platform);
  return <main className="reference-content platform-overview">
    <p className="platform-eyebrow">Maksym Design System</p>
    <h1>{platform}</h1>
    <p>{platform === 'Web' ? 'Browser components for pointer, keyboard, and responsive web experiences.' : platform === 'App' ? 'Mobile application components for touch interactions and native platform behavior. Browser demos are identified separately from React Native implementations.' : 'Television components for remote control, directional focus navigation, and viewing from a distance.'}</p>
    {library ? <a href={library} target="_blank" rel="noreferrer">Open Figma {platform} library</a> : <p className="platform-empty">TV library registration is pending. No TV components or remote-navigation implementation are available in this repository yet.</p>}
    <h2>Components</h2>
    {components.length > 0 && <div className="platform-table-scroll"><table className="platform-table">
      <caption>{platform} component coverage</caption>
      <thead><tr><th scope="col">Component</th><th scope="col">Implementation status</th><th scope="col">Preview</th></tr></thead>
      <tbody>{components.map(item => <tr key={item.id}><th scope="row">{item.name}</th><td>{item.status}</td><td><a href={`./?path=/story/${item.id}--${item.id === 'components-rewind' ? 'forward' : 'default'}`} target="_top">Open {item.name}</a></td></tr>)}</tbody>
    </table></div>}
    {platform === 'App' && <section aria-labelledby="native-coverage"><h2 id="native-coverage">Native implementation</h2>
      <h3>Button — React Native, type-checked only</h3>
      <p>The native Button is implemented in @mds/react-native. Device rendering, touch target review, screen reader testing, and Android typography validation are pending. This browser Storybook does not render the native component.</p>
      <p><a href={`${library}?node-id=578-113`} target="_blank" rel="noreferrer">Figma App Button</a> · <a href={repository + 'packages/react-native/src/Button.tsx'} target="_blank" rel="noreferrer">Native Button source</a></p>
      <pre><code>{`import { Button } from '@mds/react-native';\n\n<Button label="Save changes" onPress={save} />`}</code></pre>
    </section>}
    <h2>Patterns</h2>
    <p>No composed {platform} patterns are documented yet. Component examples above do not represent complete product flows.</p>
    <h2>Shared foundations</h2>
    <p>Color, spacing, typography, and original icon assets are documented in Foundations. Token coverage is partial; platform-specific values must be verified against the source library.</p>
    <p><a href={libraryUrl('foundations')} target="_blank" rel="noreferrer">Figma Foundations</a> · <a href={libraryUrl('iconography')} target="_blank" rel="noreferrer">Figma Iconography</a></p>
    <p><a href={repository + 'figma/coverage.md'} target="_blank" rel="noreferrer">Detailed migration coverage</a></p>
  </main>;
}
