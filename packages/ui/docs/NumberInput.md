# NumberInput

Number input with step buttons.

## Example

```svelte
<script lang="ts">
	import {NumberInput} from '@viancorp/ui';

	let price = $state(28);
</script>

<NumberInput bind:value={price} format={value => `${value.toFixed(2)} €`} label="Price" min={0} precision={2}/>
```

## Props

<!-- props: NumberInputProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` \| `null` | | Number. Bindable. |
| `nullable` | `boolean` | | Allows an empty field, returned as `null`. Without it an emptied field is invalid. |
| `step` | `number` | `1` | Step size. |
| `buttons` | `'arrows'` \| `'sides'` \| `'large'` \| `'none'` | `'arrows'` | `arrows` in the field, `sides`: one button on each side, `large`: large number between two buttons. On phones, `arrows` is `sides`. |
| `format` | `(value: number) => string` | | Display format while not focused. |
| `locale` | `string` | page language | Language of the number format. |
| `label` | `string` | | Label. |
| `error` | `string` \| `boolean` \| `null` | | Error message. `true` only marks the field. |
| `size` | [`Size`](shared.md#size-and-length) | `'sm'` | Size. |
| `width` | [`Length`](shared.md#size-and-length) | | Width of the field. |
| `min` | `number` | | Minimum. |
| `max` | `number` | | Maximum. |
| `precision` | `number` | | Number of decimals. Default: 0. |

| Snippet | Type | Description |
| --- | --- | --- |
| `rightSection` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Content at the right end of the field. |

| Event | Type | Description |
| --- | --- | --- |
| `onchange` | `(value: number \| null) => void` | Called with the new number on Enter, blur or step. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<input>`.

<!-- end -->

## Notes

- Invalid numbers and, without `nullable`, an emptied field stay as they are with an error, `value` does not change. Check [`fieldsAreValid()`](functions.md#fieldsarevalid) before saving.

---

[All components](../README.md#components)
