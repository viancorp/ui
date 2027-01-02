# SkeletonCards

Placeholder for a list of `ListCard`.

## Example

```svelte
<script lang="ts">
	import {ListCard, SkeletonCards} from '@viancorp/ui';

	let albums = $state<string[]>();
</script>

{#if albums}
	{#each albums as title (title)}<ListCard>{title}</ListCard>{/each}
{:else}
	<SkeletonCards actions={1} cards={4}/>
{/if}
```

## Props

<!-- props: SkeletonCardsProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cards` | `number` | `6` | Number of cards. |
| `actions` | `number` | `0` | Number of buttons per card. |
| `low` | `boolean` | `false` | Low cards, as a `ListCard` with `start`. |

<!-- end -->

---

[All components](../README.md#components)
