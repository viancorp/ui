# @viancorp/ui

Svelte 5 component library.

## Install

```
npm install @viancorp/ui
```

Requires Svelte 5.56 or later.

## Setup

Import the theme and add `Modals`, `Notifications` and `Press` to the root layout:

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import '@viancorp/ui/theme.css';
	import {Modals, Notifications, Press} from '@viancorp/ui';

	let {children} = $props();
</script>

<Modals/>
<Notifications/>
<Press/>

{@render children()}
```

## Usage

```svelte
<script lang="ts">
	import {Button, Card, notifications, Stack, TextInput} from '@viancorp/ui';

	let title = $state('');
</script>

<Card maxWidth={360}>
	<Stack>
		<TextInput bind:value={title} label="Album"/>
		<Button disabled={!title} onclick={() => notifications.success('Saved')}>Save</Button>
	</Stack>
</Card>
```

## Components

<!-- components -->

### Layout

| Component | Description |
| --- | --- |
| [ActionBar](docs/ActionBar.md) | Bar at the bottom of the page for actions on a selection. |
| [AppFrame](docs/AppFrame.md) | App layout: menu and page. |
| [BottomMenu](docs/BottomMenu.md) | Navigation bar for phones. |
| [Box](docs/Box.md) | `<div>` with spacing and width props. |
| [Card](docs/Card.md) | Container with background, title and sections. |
| [Center](docs/Center.md) | Centres its content horizontally and vertically. |
| [Container](docs/Container.md) | Centred container with a maximum width. |
| [Divider](docs/Divider.md) | Horizontal line. |
| [Grid](docs/Grid.md) | Grid with columns of different widths. |
| [Group](docs/Group.md) | Horizontal layout, wraps. |
| [Legend](docs/Legend.md) | Legend for colours and symbols. |
| [ListCard](docs/ListCard.md) | Clickable card for lists. |
| [Paper](docs/Paper.md) | Container with background. |
| [SideMenu](docs/SideMenu.md) | Navigation menu for desktop. |
| [SimpleGrid](docs/SimpleGrid.md) | Grid with columns of equal width. |
| [Space](docs/Space.md) | Empty space of a given size. |
| [Stack](docs/Stack.md) | Vertical layout. |
| [Swatch](docs/Swatch.md) | Colour sample. |
| [TopBar](docs/TopBar.md) | Sticky bar at the top of a page or window. |

### Text

| Component | Description |
| --- | --- |
| [CenterTitle](docs/CenterTitle.md) | Title for an empty page. |
| [Code](docs/Code.md) | Inline code. |
| [Text](docs/Text.md) | Text with size, weight and colour. |
| [Title](docs/Title.md) | Heading. |

### Buttons

| Component | Description |
| --- | --- |
| [ActionIcon](docs/ActionIcon.md) | Icon button. |
| [Button](docs/Button.md) | Button with optional icons. |

### Fields

| Component | Description |
| --- | --- |
| [Autocomplete](docs/Autocomplete.md) | Text input with suggestions. Free text allowed. |
| [Checkbox](docs/Checkbox.md) | Checkbox with label. |
| [ChipGroup](docs/ChipGroup.md) | Multiple selection as chips. |
| [NativeSelect](docs/NativeSelect.md) | Native `<select>`. |
| [NumberInput](docs/NumberInput.md) | Number input with step buttons. |
| [PasswordInput](docs/PasswordInput.md) | Password input with show button. |
| [RadioGroup](docs/RadioGroup.md) | Single selection as radio buttons. |
| [RowText](docs/RowText.md) | Editable text in a table row. |
| [SegmentedControl](docs/SegmentedControl.md) | Single selection as a row of buttons. |
| [Switch](docs/Switch.md) | Toggle switch. |
| [Textarea](docs/Textarea.md) | Multi-line text input. |
| [TextInput](docs/TextInput.md) | Single-line text input. |

### Tables, lists and data

| Component | Description |
| --- | --- |
| [Accordion](docs/Accordion.md) | Collapsible section. |
| [EditableText](docs/EditableText.md) | Text that opens a prompt on click. |
| [Facts](docs/Facts.md) | List of labels and values. |
| [Figure](docs/Figure.md) | Large number with label. |
| [Image](docs/Image.md) | Image with optional aspect ratio. |
| [List](docs/List.md) | List with dividers. |
| [OrderedList](docs/OrderedList.md) | List that the user can reorder. |
| [PageSelector](docs/PageSelector.md) | Pagination. |
| [RowPlace](docs/RowPlace.md) | Position of a table row, with buttons to move it. |
| [Scrollable](docs/Scrollable.md) | Scroll container. |
| [SkeletonCards](docs/SkeletonCards.md) | Placeholder for a list of `ListCard`. |
| [SkeletonRows](docs/SkeletonRows.md) | Placeholder for table rows. |
| [Table](docs/Table.md) | Table with sticky header. |
| [Timeline](docs/Timeline.md) | Vertical list of events. |

### Dates

| Component | Description |
| --- | --- |
| [Calendar](docs/Calendar.md) | Inline calendar to select a day or month. |
| [DatePicker](docs/DatePicker.md) | Field to select a day or month. |
| [DateSwitch](docs/DateSwitch.md) | Day or month with previous and next buttons. |
| [MonthGrid](docs/MonthGrid.md) | Month view with custom content per day. |

### Feedback

| Component | Description |
| --- | --- |
| [Alert](docs/Alert.md) | Message box. |
| [Badge](docs/Badge.md) | Small label for a status or tag. |
| [Loader](docs/Loader.md) | Spinner. |
| [Overlay](docs/Overlay.md) | Covers its parent. |
| [Progress](docs/Progress.md) | Progress bar with text. |
| [Skeleton](docs/Skeleton.md) | Placeholder while loading. |
| [SkeletonTable](docs/SkeletonTable.md) | Placeholder for a table or list. |
| [Tooltip](docs/Tooltip.md) | Tooltip on hover and focus. |

### Menus

| Component | Description |
| --- | --- |
| [Dropdown](docs/Dropdown.md) | Button that opens a panel. |
| [Menu](docs/Menu.md) | Button that opens a list of actions. |

### Windows

| Component | Description |
| --- | --- |
| [Modals](docs/Modals.md) | Renders windows opened with `modals`. |

### Notifications

| Component | Description |
| --- | --- |
| [Notification](docs/Notification.md) | Inline notification. |
| [Notifications](docs/Notifications.md) | Renders notifications sent with `notifications`. |

### Charts

| Component | Description |
| --- | --- |
| [BarList](docs/BarList.md) | Horizontal bar chart with values. |
| [ChartFrame](docs/ChartFrame.md) | Chart with a title and a table view. |
| [ColumnChart](docs/ColumnChart.md) | Column chart with optional areas and lines. |

### Touch

| Component | Description |
| --- | --- |
| [Press](docs/Press.md) | Touch feedback for all buttons on phones. |

<!-- end -->

## Functions

| Function | Description |
| --- | --- |
| [modals](docs/Modals.md#modals-1) | Windows, alerts, confirmations and prompts |
| [notifications](docs/Notifications.md#notifications-1) | Notifications |
| [pickPeriod](docs/Calendar.md#pickperiod) | Period selection in a window |
| [nextPeriod](docs/Calendar.md#nextperiod) | Period selection with `Calendar` |
| [RowOrder](docs/RowPlace.md#roworder) | Order of table rows |
| [setTexts](docs/functions.md#settexts) | Translations |
| [fieldsAreValid](docs/functions.md#fieldsarevalid) | Form validation |
| [hotkeys](docs/functions.md#hotkeys) | Keyboard shortcuts |
| [onScan](docs/functions.md#onscan) | Barcode scanner input |
| [inView](docs/functions.md#inview) | Element visibility |
| [onPhone](docs/functions.md#onphone) | Phone detection |
| [reset](docs/functions.md#reset) | Reset for tests |

## Guides

| Guide | Description |
| --- | --- |
| [Shared](docs/shared.md) | Spacing, sizes, colours, events |
| [Layout](docs/layout.md) | Sticky and scrolling parts of pages and windows |
| [Phones](docs/phones.md) | Phone layout |
| [svelteui](docs/svelteui.md) | Migration from svelteui |
| [Changelog](CHANGELOG.md) | Changes by version |

## Theme

Dark by default. Colours, sizes and radii are CSS variables, see [theme.css](src/lib/theme.css). Override them after the import:

```css
:root {
	--ui-background: #10151c;
	--ui-accent-fill: #087f5b;
	--ui-title-weight: 700;
}
```

Light theme: [light.css](src/example/light.css).

## Browsers

Safari 15.4, Chrome 98, Edge 98, Firefox 94. Set `build.target` accordingly.

## Development

Run `corepack pnpm install`, then in `packages/ui`:

| Command | Description |
| --- | --- |
| `pnpm dev` | Examples on http://127.0.0.1:3010 |
| `pnpm check` | Type check |
| `pnpm test` | Unit tests |
| `pnpm test:browser` | Browser tests |
| `pnpm readmes` | Generates the prop tables and the component list |

Pushing a new version to master publishes it to npm.

## License

All rights reserved.
