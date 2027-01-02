# Loader

Spinner.

## Example

```svelte
<script lang="ts">
	import {Loader} from '@viancorp/ui';
</script>

<Loader centered/>
```

## Props

<!-- props: LoaderProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | [`Size`](shared.md#size-and-length) \| `number` | `'md'` | Size or pixels. |
| `color` | [`Color`](shared.md#color) | `'accent'` | Colour. |
| `centered` | `boolean` | `false` | Centred horizontally, `--ui-empty-top` from the top. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<svg>`.

<!-- end -->

---

[All components](../README.md#components)
