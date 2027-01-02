# Shared props and types

## Spacing and width

| Prop | Description |
| --- | --- |
| `m`, `mx`, `my`, `mt`, `mr`, `mb`, `ml` | Margin: all sides, horizontal, vertical, top, right, bottom, left |
| `p`, `px`, `py`, `pt`, `pr`, `pb`, `pl` | Padding, same order |
| `width`, `minWidth`, `maxWidth` | Width, including padding |

Type: [`Length`](#size-and-length).

```svelte
<Button mt="md" px={40} width="100%">Save</Button>
```

## Size and Length

- `Size`: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`
- `Length`: `Size`, pixels as a number, or any CSS length

| Pixels | `xs` | `sm` | `md` | `lg` | `xl` |
| --- | --- | --- | --- | --- | --- |
| Spacing | 10 | 12 | 16 | 20 | 24 |
| Radius | 2 | 4 | 8 | 16 | 32 |
| Font size | 12 | 14 | 16 | 18 | 20 |

Variables in [theme.css](../src/lib/theme.css). Some are larger on phones.

## Color

Palette name or any CSS colour.

Palette: `accent`, `dark`, `gray`, `red`, `pink`, `grape`, `violet`, `indigo`, `blue`, `cyan`, `teal`, `green`, `lime`, `yellow`, `orange`.

Text contrast is calculated, except for `var(...)`.

## Choice

Option of a field: a value, or an object.

<!-- type: ChoiceWithLabel -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Value` | **required** | Value. |
| `label` | `string` | | Label. Default: the value. |
| `disabled` | `boolean` | | Disables the option. |

<!-- end -->

```svelte
<NativeSelect items={['S', 'M', 'L']}/>
<NativeSelect items={[{value: 1, label: 'January'}, {value: 2, label: 'February', disabled: true}]}/>
```

## Attributes

Other attributes, `class` and `style` are set on the element of the component. In fields, `class` and `style` are set on the border or label, other attributes on the `<input>`, `<select>` or `<button>`. `RadioGroup`, `ChipGroup` and `SegmentedControl` set all of them on the outer `<div>`. `ListCard` sets `class` and `style` on the card, other attributes on the `<button>`.

## Events

`onchange` receives the new value, not the event.

To reject a change, bind to a getter and a setter:

```svelte
<NativeSelect bind:value={() => status, confirmStatus} items={['open', 'closed']}/>
```

## Icons

Icons of `1em`, e.g. from Iconify, are scaled to the size of the `Button` or `ActionIcon`.

## Types

Components export their props type, e.g. `ButtonProps`. `Center`, `CenterTitle` and `Card.Section` take `BoxProps`.

---

[All components](../README.md#components)
