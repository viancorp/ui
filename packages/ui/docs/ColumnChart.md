# ColumnChart

Column chart with optional areas and lines.

## Example

```svelte
<script lang="ts">
	import {ColumnChart} from '@viancorp/ui';
</script>

<ColumnChart
	label="Songs a day"
	points={[{label: 'Monday 3 August', tick: 'Mon'}, {label: 'Tuesday 4 August', tick: 'Tue', note: 'Concert'}]}
	series={[{name: 'This week', values: [12, 18]}, {name: 'Last week', values: [9, null], kind: 'area'}]}
/>
```

## Props

<!-- props: ColumnChartProps -->

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Accessible name. |
| `points` | [`ColumnChartPoint`](#columnchartpoint)`[]` | **required** | Points, from left to right. |
| `series` | [`ColumnChartSeries`](#columnchartseries)`[]` | **required** | Data series. Columns are stacked from the bottom. |
| `format` | `(value: number) => string` | page language | Number format. |
| `height` | `number` | `260` | Height in pixels, without the legend. |
| `selected` | `number` | | Index of the highlighted point. |

| Event | Type | Description |
| --- | --- | --- |
| `onselect` | `(index: number) => void` | Called with the index of the selected point. |

Also: [spacing and width props](shared.md#spacing-and-width), attributes of `<div>`.

<!-- end -->

### ColumnChartPoint

<!-- type: ColumnChartPoint -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Title in the tooltip. |
| `tick` | `string` | | Axis label. Omitted if there is no room. |
| `note` | `string` | | Extra line in the tooltip. Shades the column. |

<!-- end -->

### ColumnChartSeries

<!-- type: ColumnChartSeries -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | Name in the legend and the tooltip. |
| `values` | `(number \| null)[]` | **required** | One value per point. `null`: no value. |
| `kind` | `'column'` \| `'area'` \| `'line'` | | `column` (default), `area` behind the columns, or `line`. |
| `color` | [`Color`](shared.md#color) | | Colour. Default: `--ui-chart-1` and `--ui-chart-2`, areas `--ui-chart-before`. Required from the third column or line series. |

<!-- end -->

---

[All components](../README.md#components)
