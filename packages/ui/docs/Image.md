# Image

Image with optional aspect ratio.

## Example

```svelte
<script lang="ts">
	import {Image} from '@viancorp/ui';
</script>

<Image alt="Cover of Blue Train" radius="sm" ratio="1 / 1" src="/covers/blue-train.webp" width={120}/>
```

## Props

<!-- props: ImageProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | | Image URL. |
| `alt` | `string` | `''` | Alternative text. |
| `width` | [`Length`](shared.md#size-and-length) | `'100%'` | Width. |
| `height` | [`Length`](shared.md#size-and-length) | `'auto'` | Height. |
| `ratio` | `number` \| `string` | | Aspect ratio, e.g. `3 / 2`. Crops the image. |
| `radius` | [`Length`](shared.md#size-and-length) | `0` | Corner radius. |

| Event | Type | Description |
| --- | --- | --- |
| `onclick` | `(event: MouseEvent) => void` | Called on click. Renders the image as a button. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<img>`.

<!-- end -->

---

[All components](../README.md#components)
