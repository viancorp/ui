# SideMenu

Navigation menu for desktop.

## Example

```svelte
<script lang="ts">
	import {AppFrame, SideMenu, Text, Title} from '@viancorp/ui';
	import AlbumIcon from './AlbumIcon.svelte';

	let page = $state('albums');
</script>

<AppFrame>
	{#snippet side()}
		<SideMenu
			items={[{value: 'albums', label: 'Albums', count: 2}, {value: 'artists', label: 'Artists'}]}
			itemsAtEnd={[{value: 'out', label: 'Sign out'}]}
			onselect={value => page = value}
			value={page}
		>
			{#snippet header()}<Title order={3}>Records</Title>{/snippet}
			{#snippet icon()}<AlbumIcon/>{/snippet}
		</SideMenu>
	{/snippet}

	<Text>The page</Text>
</AppFrame>

<style>
	:global(:root) {
		--ui-side-bar: 230px;
	}
</style>
```

## Props

<!-- props: SideMenuProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | [`BottomMenuItem`](BottomMenu.md#bottommenuitem)`[]` | **required** | Menu items. |
| `itemsAtEnd` | [`BottomMenuItem`](BottomMenu.md#bottommenuitem)`[]` | `[]` | Menu items at the bottom. |
| `value` | `string` \| `null` | | Active item. |

| Snippet | Type | Description |
| --- | --- | --- |
| `icon` | [`Snippet`](https://svelte.dev/docs/svelte/snippet)`<[item: BottomMenuItem]>` | Icon of an item. |
| `header` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content above the items. |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content below the items. |

| Event | Type | Default | Description |
| --- | --- | --- | --- |
| `onselect` | `(value: string) => void` | **required** | Called with the value of the clicked item. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

## Notes

- Set `--ui-side-bar` to the width. Default: 0.

---

[All components](../README.md#components)
