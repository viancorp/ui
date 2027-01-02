# Modals

Renders windows opened with `modals`.

## Example

```svelte
<script lang="ts">
	import {Modals} from '@viancorp/ui';
</script>

<!-- src/routes/+layout.svelte -->
<Modals/>
```

## Props

<!-- props: ModalsProps -->

None.

<!-- end -->

## modals

```ts
import {modals} from '@viancorp/ui';

await modals.alert('Not found', {message: 'No album with this code', color: 'red'});

if (await modals.confirm('Remove the album?', {danger: true})) remove();

const name = await modals.prompt('Name', {initialValue: 'Blue Train'});
const count = await modals.prompt('Quantity', {isNumber: true, min: 1});
const size = await modals.select('Size', ['7', '12']);

const album = await modals.open(AlbumWindow, {id}, {title: 'Album', size: 'sm'}).onClose;
```

| Function | Description |
| --- | --- |
| `alert(title, options)` | Shows a message |
| `confirm(title, options)` | Asks for confirmation. Returns `true` or `false` |
| `prompt(title, options)` | Asks for a text or number |
| `select(title, items, options)` | Asks for one of several [options](shared.md#choice) |
| `open(component, props, options)` | Opens a component in a window. Returns `close` and the promise `onClose` |
| `full(component, props, options)` | Same, full screen |
| `beforeClose(mayClose)` | Called before the user closes the window. `false` keeps it open |
| `close(id, answer)` | Closes a window, without `beforeClose` |
| `closeAll()` | Closes all windows, without `beforeClose` |
| `any()`, `count()` | Whether a window is open, number of open windows |
| `autoFillPrompt(text)` | Answers the open prompt |

If cancelled, `prompt`, `select` and `onClose` return `undefined`, `confirm` returns `false`.

`$modals` contains the open windows with `id` and `kind` (`message`, `question` or `window`), the top one last.

### ModalOptions

<!-- type: ModalOptions -->

| Property | Type | Description |
| --- | --- | --- |
| `title` | `string` | Accessible name. Not visible. |
| `size` | [`Size`](shared.md#size-and-length) \| `'full'` \| `'auto'` \| `number` | Width: size or pixels. `auto`: width of the content. `full`: full screen. Ignored on phones except `full`. |
| `centered` | `boolean` | Vertically centred. Not on phones. |
| `withCloseButton` | `boolean` \| `'above'` | Close button. `above`: in its own row. |

<!-- end -->

### AlertOptions

<!-- type: AlertOptions -->

| Property | Type | Description |
| --- | --- | --- |
| `message` | `string` | Text below the title. |
| `color` | [`Color`](shared.md#color) | Colour of title and button. Default: green. |
| `okText` | `string` | Button text. |

<!-- end -->

### ConfirmOptions

<!-- type: ConfirmOptions -->

| Property | Type | Description |
| --- | --- | --- |
| `message` | `string` | Text below the title. |
| `danger` | `boolean` | Red button. |
| `yesText` | `string` | Text of the confirm button. |
| `noText` | `string` | Text of the cancel button. |
| `signal` | `AbortSignal` | Closes the question on abort. |

<!-- end -->

### PromptOptions

`min`, `max`, `precision` and `nullable` require `isNumber: true`.

<!-- type: NumberPromptOptions -->

| Property | Type | Description |
| --- | --- | --- |
| `nullable` | `boolean` | Allows an empty value, returned as `null`. |
| `initialValue` | `string` \| `number` \| `null` | Initial value. |
| `isCode` | `boolean` | Accepts barcode scanner input. See `onScan`. |
| `message` | `string` | Text below the title. |
| `label` | `string` | Label of the field. Accessible name on phones. |
| `confirmText` | `string` | Text of the confirm button. |
| `cancelText` | `string` | Text of the cancel button. |
| `min` | `number` | Minimum. |
| `max` | `number` | Maximum. |
| `precision` | `number` | Number of decimals. Default: 0. |

<!-- end -->

### SelectOptions

<!-- type: SelectOptions -->

| Property | Type | Description |
| --- | --- | --- |
| `initialValue` | `Value` \| `null` | Initial value. Default: the first item. |
| `message` | `string` | Text below the title. |
| `label` | `string` | Label of the field. Accessible name on phones. |
| `confirmText` | `string` | Text of the confirm button. |
| `cancelText` | `string` | Text of the cancel button. |

<!-- end -->

## Custom window

Receives `close` as a prop. `WindowProps<Answer>` sets the type of the answer.

```svelte
<script lang="ts">
	import {Button, modals, TextInput, type WindowProps} from '@viancorp/ui';

	interface Props extends WindowProps<string> { title: string }

	let {title, close}: Props = $props();

	let next = $state('');

	modals.beforeClose(() => !next || modals.confirm('Discard changes?'));
</script>

<TextInput autofocus bind:value={next} label={title}/>
<Button mt="md" onclick={() => close(next)}>Save</Button>
```

## Notes

- Use once, in the root layout.
- Windows stay open on navigation. Call `modals.closeAll()` in `beforeNavigate` to close them.
- Browser only: do not open windows during server-side rendering.

---

[All components](../README.md#components)
