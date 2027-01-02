# Accordion

Collapsible section.

## Example

```svelte
<script lang="ts">
	import {Accordion} from '@viancorp/ui';
</script>

<Accordion>
	{#snippet control()}Who plays on it{/snippet}

	John Coltrane, Lee Morgan, Curtis Fuller
</Accordion>
```

## Props

<!-- props: AccordionProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'default'` \| `'filled'` | `'default'` | `filled`: background while open, on phones always. `default`: border below. |
| `open` | `boolean` | | Open state. Bindable. |

| Snippet | Type | Default | Description |
| --- | --- | --- | --- |
| `control` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | **required** | Header. Always visible. |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | | Content. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<details>`.

<!-- end -->

---

[All components](../README.md#components)
