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
| [ActionBar](packages/ui/docs/ActionBar.md) | Bar at the bottom of the page for actions on a selection. |
| [AppFrame](packages/ui/docs/AppFrame.md) | App layout: menu and page. |
| [BottomMenu](packages/ui/docs/BottomMenu.md) | Navigation bar for phones. |
| [Box](packages/ui/docs/Box.md) | `<div>` with spacing and width props. |
| [Card](packages/ui/docs/Card.md) | Container with background, title and sections. |
| [Center](packages/ui/docs/Center.md) | Centres its content horizontally and vertically. |
| [Container](packages/ui/docs/Container.md) | Centred container with a maximum width. |
| [Divider](packages/ui/docs/Divider.md) | Horizontal line. |
| [Grid](packages/ui/docs/Grid.md) | Grid with columns of different widths. |
| [Group](packages/ui/docs/Group.md) | Horizontal layout, wraps. |
| [Legend](packages/ui/docs/Legend.md) | Legend for colours and symbols. |
| [ListCard](packages/ui/docs/ListCard.md) | Clickable card for lists. |
| [Paper](packages/ui/docs/Paper.md) | Container with background. |
| [SideMenu](packages/ui/docs/SideMenu.md) | Navigation menu for desktop. |
| [SimpleGrid](packages/ui/docs/SimpleGrid.md) | Grid with columns of equal width. |
| [Space](packages/ui/docs/Space.md) | Empty space of a given size. |
| [Stack](packages/ui/docs/Stack.md) | Vertical layout. |
| [Swatch](packages/ui/docs/Swatch.md) | Colour sample. |
| [TopBar](packages/ui/docs/TopBar.md) | Sticky bar at the top of a page or window. |

### Text

| Component | Description |
| --- | --- |
| [CenterTitle](packages/ui/docs/CenterTitle.md) | Title for an empty page. |
| [Code](packages/ui/docs/Code.md) | Inline code. |
| [Text](packages/ui/docs/Text.md) | Text with size, weight and colour. |
| [Title](packages/ui/docs/Title.md) | Heading. |

### Buttons

| Component | Description |
| --- | --- |
| [ActionIcon](packages/ui/docs/ActionIcon.md) | Icon button. |
| [Button](packages/ui/docs/Button.md) | Button with optional icons. |

### Fields

| Component | Description |
| --- | --- |
| [Autocomplete](packages/ui/docs/Autocomplete.md) | Text input with suggestions. Free text allowed. |
| [Checkbox](packages/ui/docs/Checkbox.md) | Checkbox with label. |
| [ChipGroup](packages/ui/docs/ChipGroup.md) | Multiple selection as chips. |
| [NativeSelect](packages/ui/docs/NativeSelect.md) | Native `<select>`. |
| [NumberInput](packages/ui/docs/NumberInput.md) | Number input with step buttons. |
| [PasswordInput](packages/ui/docs/PasswordInput.md) | Password input with show button. |
| [RadioGroup](packages/ui/docs/RadioGroup.md) | Single selection as radio buttons. |
| [RowText](packages/ui/docs/RowText.md) | Editable text in a table row. |
| [SegmentedControl](packages/ui/docs/SegmentedControl.md) | Single selection as a row of buttons. |
| [Switch](packages/ui/docs/Switch.md) | Toggle switch. |
| [Textarea](packages/ui/docs/Textarea.md) | Multi-line text input. |
| [TextInput](packages/ui/docs/TextInput.md) | Single-line text input. |

### Tables, lists and data

| Component | Description |
| --- | --- |
| [Accordion](packages/ui/docs/Accordion.md) | Collapsible section. |
| [EditableText](packages/ui/docs/EditableText.md) | Text that opens a prompt on click. |
| [Facts](packages/ui/docs/Facts.md) | List of labels and values. |
| [Figure](packages/ui/docs/Figure.md) | Large number with label. |
| [Image](packages/ui/docs/Image.md) | Image with optional aspect ratio. |
| [List](packages/ui/docs/List.md) | List with dividers. |
| [OrderedList](packages/ui/docs/OrderedList.md) | List that the user can reorder. |
| [PageSelector](packages/ui/docs/PageSelector.md) | Pagination. |
| [RowPlace](packages/ui/docs/RowPlace.md) | Position of a table row, with buttons to move it. |
| [Scrollable](packages/ui/docs/Scrollable.md) | Scroll container. |
| [SkeletonCards](packages/ui/docs/SkeletonCards.md) | Placeholder for a list of `ListCard`. |
| [SkeletonRows](packages/ui/docs/SkeletonRows.md) | Placeholder for table rows. |
| [Table](packages/ui/docs/Table.md) | Table with sticky header. |
| [Timeline](packages/ui/docs/Timeline.md) | Vertical list of events. |

### Dates

| Component | Description |
| --- | --- |
| [Calendar](packages/ui/docs/Calendar.md) | Inline calendar to select a day or month. |
| [DatePicker](packages/ui/docs/DatePicker.md) | Field to select a day or month. |
| [DateSwitch](packages/ui/docs/DateSwitch.md) | Day or month with previous and next buttons. |
| [MonthGrid](packages/ui/docs/MonthGrid.md) | Month view with custom content per day. |

### Feedback

| Component | Description |
| --- | --- |
| [Alert](packages/ui/docs/Alert.md) | Message box. |
| [Badge](packages/ui/docs/Badge.md) | Small label for a status or tag. |
| [Loader](packages/ui/docs/Loader.md) | Spinner. |
| [Overlay](packages/ui/docs/Overlay.md) | Covers its parent. |
| [Progress](packages/ui/docs/Progress.md) | Progress bar with text. |
| [Skeleton](packages/ui/docs/Skeleton.md) | Placeholder while loading. |
| [SkeletonTable](packages/ui/docs/SkeletonTable.md) | Placeholder for a table or list. |
| [Tooltip](packages/ui/docs/Tooltip.md) | Tooltip on hover and focus. |

### Menus

| Component | Description |
| --- | --- |
| [Dropdown](packages/ui/docs/Dropdown.md) | Button that opens a panel. |
| [Menu](packages/ui/docs/Menu.md) | Button that opens a list of actions. |

### Windows

| Component | Description |
| --- | --- |
| [Modals](packages/ui/docs/Modals.md) | Renders windows opened with `modals`. |

### Notifications

| Component | Description |
| --- | --- |
| [Notification](packages/ui/docs/Notification.md) | Inline notification. |
| [Notifications](packages/ui/docs/Notifications.md) | Renders notifications sent with `notifications`. |

### Charts

| Component | Description |
| --- | --- |
| [BarList](packages/ui/docs/BarList.md) | Horizontal bar chart with values. |
| [ChartFrame](packages/ui/docs/ChartFrame.md) | Chart with a title and a table view. |
| [ColumnChart](packages/ui/docs/ColumnChart.md) | Column chart with optional areas and lines. |

### Touch

| Component | Description |
| --- | --- |
| [Press](packages/ui/docs/Press.md) | Touch feedback for all buttons on phones. |

<!-- end -->

## Functions

| Function | Description |
| --- | --- |
| [modals](packages/ui/docs/Modals.md#modals-1) | Windows, alerts, confirmations and prompts |
| [notifications](packages/ui/docs/Notifications.md#notifications-1) | Notifications |
| [pickPeriod](packages/ui/docs/Calendar.md#pickperiod) | Period selection in a window |
| [nextPeriod](packages/ui/docs/Calendar.md#nextperiod) | Period selection with `Calendar` |
| [RowOrder](packages/ui/docs/RowPlace.md#roworder) | Order of table rows |
| [setTexts](packages/ui/docs/functions.md#settexts) | Translations |
| [fieldsAreValid](packages/ui/docs/functions.md#fieldsarevalid) | Form validation |
| [hotkeys](packages/ui/docs/functions.md#hotkeys) | Keyboard shortcuts |
| [onScan](packages/ui/docs/functions.md#onscan) | Barcode scanner input |
| [inView](packages/ui/docs/functions.md#inview) | Element visibility |
| [onPhone](packages/ui/docs/functions.md#onphone) | Phone detection |
| [reset](packages/ui/docs/functions.md#reset) | Reset for tests |

## Guides

| Guide | Description |
| --- | --- |
| [Shared](packages/ui/docs/shared.md) | Spacing, sizes, colours, events |
| [Layout](packages/ui/docs/layout.md) | Sticky and scrolling parts of pages and windows |
| [Phones](packages/ui/docs/phones.md) | Phone layout |
| [svelteui](packages/ui/docs/svelteui.md) | Migration from svelteui |
| [Changelog](packages/ui/CHANGELOG.md) | Changes by version |

## Theme

Dark by default. Colours, sizes and radii are CSS variables, see [theme.css](packages/ui/src/lib/theme.css). Override them after the import:

```css
:root {
	--ui-background: #10151c;
	--ui-accent-fill: #087f5b;
	--ui-title-weight: 700;
}
```

Light theme: [light.css](packages/ui/src/example/light.css).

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
