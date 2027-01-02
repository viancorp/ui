# ListCard

Clickable card for lists.

## Example

```svelte
<script lang="ts">
	import {ActionIcon, ListCard, Text, Title} from '@viancorp/ui';
	import CopyIcon from './CopyIcon.svelte';
</script>

<ListCard onclick={() => console.log('open')}>
	<Title order={4}>Blue Train</Title>
	<Text color="dimmed">John Coltrane</Text>

	{#snippet actions()}<ActionIcon label="Copy" size="lg"><CopyIcon/></ActionIcon>{/snippet}
</ListCard>
```

## Props

<!-- props: ListCardProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `p` | [`Length`](shared.md#size-and-length) | `'sm'` | Padding. With `start`: `3px 10px`. |
| `startOpens` | `boolean` | `false` | Makes `start` part of the button. |
| `outline` | [`Color`](shared.md#color) | | Outline colour. |
| `highlighted` | `boolean` | `false` | Ring around the card. |
| `loading` | `boolean` | `false` | Dims the card and disables it, with `start` and `actions`. |

| Snippet | Type | Description |
| --- | --- | --- |
| `start` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content at the left end. Renders a low card. |
| `actions` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | `ActionIcon` elements at the right end. |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

| Event | Type | Description |
| --- | --- | --- |
| `onhold` | `() => void` | Called on long press, after 0.5 s. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<button>`.

<!-- end -->

## Low card

With `start`, e.g. for a code.

```svelte
<ListCard onclick={open} style="--ui-card-color: teal; --ui-card-edge: orange">
	{#snippet start()}<EditableText onchange={setCode} value={code}>{code}</EditableText>{/snippet}

	{title}
</ListCard>
```

| Variable | Description |
| --- | --- |
| `--ui-card-color` | Background colour |
| `--ui-card-edge` | Colour of a line at the left edge |

## Notes

- No interactive elements in the content. Use `actions` or `start`.
- `onhold` needs a visible alternative.

---

[All components](../README.md#components)
