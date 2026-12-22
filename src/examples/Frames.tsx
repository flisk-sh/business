// Where the menu is and how it is separated from the page. Changing it here changes this visit, so you can walk around in it.
import { Button } from '@astryxdesign/core/Button';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { VStack } from '@astryxdesign/core/Stack';
import { FAMILY_FRAME, useLook, type Frame } from '../../kit/look.tsx';
import { Page } from '../../kit/Page.tsx';

const MENUS: [Frame['menu'], string, string][] = [
  ['side', 'On the side', 'Room for sections and for more items later. Every Flisk portal has this one.'],
  ['top', 'On top', 'For a few items that will stay few, over a wide page.'],
  ['both', 'Both', 'The top is for the whole suite, the side is for one product.'],
];
const BACKS: [Frame['background'], string, string][] = [
  ['section', 'Section', 'The menu is one surface with a line beside it. Every Flisk portal has this one.'],
  ['elevated', 'Raised', 'The page is a sheet that lies on the menu.'],
  ['wash', 'Wash', 'The menu has a light gray ground.'],
  ['surface', 'Surface', 'The menu and the page are the same color.'],
];

export default function Frames() {
  const { frame, setFrame } = useLook();
  const isFamily = frame.menu === FAMILY_FRAME.menu && frame.background === FAMILY_FRAME.background;
  return (
    <Page title="Frame options" about="Pick one and walk around. A reload brings the Flisk frame back." width="text" actions={<Button label="Flisk frame" isDisabled={isFamily} onClick={() => setFrame(FAMILY_FRAME)} />}>
      <VStack gap={8}>
        <RadioList label="Where the menu is" value={frame.menu} onChange={(menu) => setFrame({ ...frame, menu: menu as Frame['menu'] })}>{MENUS.map(([v, l, d]) => <RadioListItem key={v} value={v} label={l} description={d} />)}</RadioList>
        <RadioList label="How it is separated" value={frame.background} onChange={(background) => setFrame({ ...frame, background: background as Frame['background'] })}>{BACKS.map(([v, l, d]) => <RadioListItem key={v} value={v} label={l} description={d} />)}</RadioList>
      </VStack>
    </Page>
  );
}
