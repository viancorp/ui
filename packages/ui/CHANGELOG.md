# Changelog

Breaking changes are released as major versions, before 1.0.0 as minor versions.

## 1.2.0

- `Table.Title` and `RowSort`: rows sorted by a click on a column title.

## 1.1.0

- `ListCard`: `outline`, `highlighted`, `loading`. Words longer than the card are broken.
- `Group`: `rowSpacing`.
- `Legend`: `spacing`.
- `Table`: `titleAlign`.
- Fix `Tooltip`: with `allowPointerEvents` it stays open while the mouse moves to it.
- Fix `width`, `minWidth` and `maxWidth`: they include the padding in all components.
- Fix the peer dependency: Svelte 5.56 or later. Older versions could not compile the package.
- Correct the docs.

## 1.0.2

- Fix held Enter: it answers a prompt once, and does not press the button that gets the focus back. The same for menus, and for Escape in stacked windows.
- `EditableText`: `onchange` is not called if the value is unchanged. Without `value`, an empty answer counts as unchanged.
- Fix `NumberInput`: an emptied field without `nullable` stays empty with an error, and `fieldsAreValid()` returns `false`. Before, the old number came back. Set `nullable` where a field may be empty, and check `fieldsAreValid()` before saving.
- Fix `fieldsAreValid()`: an invalid field without an error text shows the browser's message, for example `type="number"` with "-".
- Fix double tap on a button that closes a window: the second tap does not reach `touchstart` handlers below it.

## 1.0.1

- Fix invisible text in fields narrower than 44 px: the padding shrinks with the width.
- Remove the browser's arrows from `type="number"`.

## 1.0.0

- First stable release.
- Shorten the component docs.
- Add `open` to `AccordionProps`, `src` and `alt` to `ImageProps`.

## 0.7.2

- Add headers to all tables in the docs.

## 0.7.1

- Add docs for each component.
- Add descriptions to all prop types.

## 0.7.0

Added:

- `width`, `minWidth` and `maxWidth` for all components with margins. Padding is included.
- `Card.Title`, `Facts`, `Figure`, `Legend` and `Swatch`.
- `Button`: `variant="text"`.
- `Text`, `Title`: `color="strong"`, `noWrap`, `digits`, `lineHeight`.
- `Table`: `data-strong`, `data-faded`, `data-chosen`.
- `Badge`: `variant="outline"`, `uppercase`.
- `Alert`: `align`, `end`.
- `TopBar`: `stacks`.
- `SimpleGrid`: `atLeast`.
- `Grid`: `align`. `Grid.Col`: `width="max-content"`.
- `Image`, `Skeleton`: `ratio`, `radius`.
- `Image`: keyboard support with `onclick`.
- Margins for `DateSwitch`, `MonthGrid.Item`, `RowPlace`, `BottomMenu`, `Menu.Item` and `Code`.
- `class` and `style` for `DateSwitch`, `MonthGrid.Item` and `RowPlace`.

Changed:

- Icons of `1em` in `Button` and `ActionIcon` scale with the button, not with the text.
- Text outside of components uses `--ui-font`.
- Higher contrast for disabled elements.

Fixed:

- Text alignment of fields and `DatePicker`.
- Bottom padding of a `List` at the end of a `Card`.
- `PageSelector`: position of the buttons with two-digit pages, size beside fields, `1/1` without results.
- Windows: centring of content higher than the screen, font of dialogs.
- Content visible behind the edges of `TopBar` and `BottomMenu` on phones.
- `RadioGroup`: alignment of dot and labels.
- `NumberInput`: button height with `buttons="sides"`.
- `Alert`: overflow and icon alignment.
- `Tooltip`: closes on click, no longer inherits text styles.
- `Calendar`: arrow alignment, hover style of marked days.
- `MonthGrid`: equal height of items.
- `Accordion`: height with a `Title`. `Timeline`: alignment of titles.
- `RowPlace`: touch targets.
- `Skeleton`: same animation as `SkeletonRows`.
- Charts: sharp column edges, sticky titles in the table view.
- `Container`: width with little content.
- Wrapping of long words.

## 0.6.1

Fixed:

- `Loader`: rotation centre and arc position.

## 0.6.0

0.5.0 was not published.

Added:

- `AppFrame`, `SideMenu`, `TopBar` and `ActionBar`.
- `BottomMenu`: `count`.
- `Scrollable`: `fills`, `toEdge`, `atLeast`. Scroll position is restored on back and forward navigation.
- `Stack`: `fits`.
- `Grid.Col`: `stays`, `width`, `span="auto"`.
- `Loader`: `centered`.
- `Notifications`: persistent notification as children.
- `PageSelector`: `label`.
- `MonthGrid` with `MonthGrid.Item`.
- `DateSwitch`, `DatePicker`, `Calendar`: `unit="month"`.
- `List` with `List.Item`.
- `ListCard`: `start`, `startOpens`, `onhold`. `SkeletonCards`: `low`.
- `Table`: `dense`, `columns`, `<tfoot data-stays>`, `data-stays="tick"`.
- `data-field` and `data-fields="shown"` for editable rows.
- `width` for all fields.
- `NumberInput`: `buttons="large"`.
- `Menu`, `Dropdown`: `at`.
- `onPhone`.
- Variables `--ui-gap`, `--ui-page-scrollbar`, `--ui-hatch`, `--ui-title`, `--ui-title-weight`, `--ui-row-field-rest`, `--ui-row-field-line`, `--ui-row-field-arrows`.

Changed:

| Before | After |
| --- | --- |
| `<PageBar>...</PageBar>` | `<TopBar>{#snippet end()}...{/snippet}</TopBar>` in an `AppFrame` |
| `<WindowTop>...</WindowTop>` | `<TopBar>...</TopBar>`. Full-width content needs `style="width: 100%"` |
| Custom `<main>` and menu | `AppFrame`, with `BottomMenu` in `footer` |
| `--ui-page-padding: 0` | `16px` |
| `--ui-table-header-top` | Set by `TopBar` |
| `--ui-table-background` | `--ui-ground` |
| `mt`, `mb` between elements of a page or window | `--ui-gap` |
| `style="left: 40px"` on the second sticky column | `data-stays="tick"` on the first one |

- `Button`: the spinner replaces the text while loading.
- `DateSwitch`: maximum width of 340 px, except on phones.
- `Menu`: `onclick` of an item is called before the menu closes.
- Full-screen windows: padding of 16 px instead of 20, no margin collapsing.
- Windows: position of the close button.
- `CenterTitle`: 30 % from the top on phones instead of 40 %.
- `Scrollable`: no scrollbar gutter on phones. Overlays scroll with the content.
- Editable rows: highlighted fields stay highlighted on hover, `DatePicker` has the width of its column.
- `RowText`: the first click selects the text with `isCode`.
- `Skeleton`: custom overlays stay on top.

Fixed:

- White corner between the scrollbars of a `Scrollable sideways`.
- Notifications hidden behind the keyboard on phones.

## 0.4.0

Added:

- `data-fields` for editable table rows, with `--ui-row-field`, `--ui-row-field-height` and `--ui-row-field-space`.
- `RowText`.
- `NumberInput`: `format`.
- Move animation for table rows with `RowPlace`.
- `SkeletonRows`: `'picture'`.
- `Scrollable`: `sideways`. `data-stays` for sticky table columns.
- `ListCard`, `SkeletonCards`, `DateSwitch`, `PageBar`, `BottomMenu` and `Press`.
- Variables `--ui-icon-xs` to `--ui-icon-xl`, `--ui-radius-nested`, `--ui-page-padding`, `--ui-press`.
- Texts `previousDay`, `nextDay`.

Changed on phones (touch screens up to 600 px):

- Buttons and fields are 40, 44 and 48 px high instead of 36, 42 and 50. `ActionIcon size="lg"`: 40 px. Compact buttons: 32 px.
- Larger corner radii.
- `NumberInput`: buttons on both sides instead of arrows.
- `Checkbox`: full-width background with a label.
- `Accordion`: `variant="filled"` always has a background.
- Windows that are not full screen open as bottom sheets.
- Dialogs: larger buttons. `modals.select` shows all options as a list.
- `WindowTop`: one line with the close button, translucent background.
- Touch feedback requires `<Press/>` in the root layout.

Fixed:

- `NumberInput`: position of the buttons with `buttons="sides"` and a label or error.

## 0.3.1

Added:

- `nextPeriod`.
- `underlined` for all calendars, with `--ui-day-underlined`.
- `SkeletonRows`, with `--ui-skeleton`.

Changed:

- `Table` uses `--ui-font`. `--ui-font-table` is removed.
- `pickPeriod`: an earlier day as the second click becomes the new first day.
- `marked` days keep their colour within a period.

Fixed:

- `Calendar`: selected day after a change of `range`.

## 0.3.0

Added:

- `Table`: `data-number`, `data-opens`, `data-empty`.
- Variables `--ui-table-line`, `--ui-table-hover-opens`.
- Support for a custom `vertical-align` on `<th>`.

Changed:

- `Table`: header background and lines instead of stripes. `--ui-table-odd` and `--ui-table-even` are removed.
- `Scrollable`: same content width with and without a scrollbar.

Fixed:

- `Table`: custom backgrounds of rows and cells on hover.

## 0.2.4

Added:

- `ColumnChart`: `kind: 'line'`.

## 0.2.3

Added:

- `1.234,50` is read as 1234.5 in `NumberInput`, `EditableText` and prompts.
- `Autocomplete`: `takesFirst`, event argument of `onselect`.
- `NumberInput`: `buttons="none"`.
- `Checkbox`: `mark`.

Fixed:

- `NumberInput`: invalid input was lost on store updates in apps without runes.

## 0.2.2

Fixed:

- Cut-off descenders in fields on Windows.

## 0.2.1

Added:

- `onScan`: `onrefused`.
- `kind` of the windows in `$modals`. Types `ModalKind`, `OpenModal`, `ScanOptions`.
- `withCloseButton: 'above'`.

Fixed:

- Remove the optional peer dependency `@sveltejs/kit`, which caused duplicate installs in workspaces. `resolve.dedupe` is no longer needed.

## 0.2.0

Added:

- `Menu`, `Dropdown`, `Autocomplete`, `Progress`, `OrderedList`, `RowPlace`, `RowOrder`, `WindowTop`, `ColumnChart`, `BarList` and `ChartFrame`.
- `inView`, `onScan`, `fieldsAreValid`.
- `isCode` for `modals.prompt` and `EditableText`, `data-code` for other fields.
- `EditableText`: `on="dblclick"`.
- Calendars: month and year selection.
- `modals.prompt`, `EditableText`: `min`, `max`, `precision`, `nullable`.
- `modals.confirm`: `signal`.
- `notifications.loading`: `close`.
- Windows: protection against double clicks, sticky close button, error boundary.
- `Tooltip`: closes when its anchor scrolls out of view.
- Variables `--ui-z-menu`, `--ui-table-header-top`, `--ui-chart-...`.
- Texts `clearText`, `crashed`, `wholeNumber`, `maxDecimals`, `atLeast`, `atMost`, `previousYear`, `nextYear`, `previousYears`, `nextYears`, `chooseMonth`, `chooseYear`, `place`, `moveUp`, `moveDown`, `showTable`, `showChart`, `total`.

Changed:

| Before | After |
| --- | --- |
| `data` of `NativeSelect` and `EditableText` | `items` |
| `items={[{value: 'S', label: 'S'}]}` of `RadioGroup`, `ChipGroup` and `SegmentedControl` | Also `items={['S']}` |
| `onchange={event => ...}` of `TextInput`, `PasswordInput` and `Textarea` | `onchange={text => ...}` |
| `initialValue` of `EditableText` | `value` |
| Type `NativeSelectItem` | `Choice` |
| `opened` of `Tooltip` | `open` |
| `w`, `h` of `Space` | `width`, `height` |
| `NumberInput` rounds and clamps invalid numbers | Shows an error. Check `fieldsAreValid()` before saving |
| `NumberInput` shows 12.5 as 13 without `precision` | 12.5 |
| `min={0}` for the numeric keyboard | Default. A negative `min` shows the text keyboard |
| `modals.prompt` and `EditableText` accept decimals with `isNumber` | Integers only without `precision` |
| `Button size={50}`: 50 px horizontal padding | 25 px |
| Safari 14.1, Chrome 87, Firefox 78 | Safari 15.4, Chrome 98, Firefox 94 |

Fixed:

- `modals.select`: `initialValue` of `0` or an empty string.

## 0.1.0

First version.
