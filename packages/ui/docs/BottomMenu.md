# BottomMenu

Navigation bar for phones.

## Example

```svelte
<script lang="ts">
	import {AppFrame, BottomMenu, Text} from '@viancorp/ui';
	import AlbumIcon from './AlbumIcon.svelte';

	let page = $state('albums');
</script>

<AppFrame>
	<Text>The page</Text>

	{#snippet footer()}
		<BottomMenu items={[{value: 'albums', label: 'Albums', count: 2}, {value: 'artists', label: 'Artists'}]} onselect={value => page = value} value={page}>
			{#snippet icon()}<AlbumIcon/>{/snippet}
		</BottomMenu>
	{/snippet}
</AppFrame>

<style>
	:global(:root) {
		--ui-bottom-bar: 59px;
	}
</style>
```

## Props

<!-- props: BottomMenuProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | [`BottomMenuItem`](#bottommenuitem)`[]` | **required** | Menu items. |
| `value` | `string` \| `null` | | Active item. |

| Snippet | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | [`Snippet`](https://svelte.dev/docs/svelte/snippet)`<[item: BottomMenuItem]>` | **required** | Icon of an item. |

| Event | Type | Default | Description |
| --- | --- | --- | --- |
| `onselect` | `(value: string) => void` | **required** | Called with the value of the clicked item. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<nav>`.

<!-- end -->

### BottomMenuItem

<!-- type: BottomMenuItem -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | Value. |
| `label` | `string` | **required** | Label. |
| `count` | `number` | | Number in a badge. Hidden for 0. |

<!-- end -->

## Notes

- Set `--ui-bottom-bar` to the height. Default: 0.

---

[All components](../README.md#components)
