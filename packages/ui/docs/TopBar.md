# TopBar

Sticky bar at the top of a page or window.

## Example

```svelte
<script lang="ts">
	import {Button, Title, TopBar} from '@viancorp/ui';
</script>

<TopBar>
	<Title order={3}>Albums</Title>

	{#snippet end()}<Button color="green">New</Button>{/snippet}
</TopBar>
```

## Props

<!-- props: TopBarProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `centered` | `boolean` | `false` | Centres the content. |
| `fills` | `boolean` | `false` | Content takes the remaining width. |
| `stacks` | `boolean` | `false` | `end` on its own line on phones. |

| Snippet | Type | Description |
| --- | --- | --- |
| `end` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content at the right end. |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

## Notes

- First element of the page, window or `Scrollable`.
- Not sticky if higher than a quarter of the screen.

---

[All components](../README.md#components)
