<!-- One bar for each thing, with its number, and a thin one below it for what it was before. A table, for a screen reader too. -->
<script lang="ts" module>
	import type {HTMLTableAttributes} from 'svelte/elements';
	import type {Color, SpacingProps} from '../style.js';

	export interface BarListItem {
		/** Name. */
		label: string;
		/** Value. `null`: no value. */
		value: number | null;
		/** Comparison value, shown as a thin bar below. */
		before?: number | null;
		/** Colour of a square beside the name. */
		color?: Color;
		/** Dimmed. */
		muted?: boolean;
	}

	export interface BarListProps extends Omit<HTMLTableAttributes, 'onselect' | 'width'>, SpacingProps {
		/** Accessible name. */
		label: string;
		/** Bars, in order. */
		items: readonly BarListItem[];
		/** Column titles of the value and the comparison value. */
		headings: readonly string[];
		/** Number format. */
		format?: (value: number) => string;
		/** End of the scale. Extended for larger values. */
		max?: number;
		/** Called with the index of the clicked row. */
		onselect?: (index: number) => void;
	}
</script>

<script lang="ts">
	import {pageLanguage} from '../language.js';
	import {styles, takeSpacing, tone} from '../style.js';

	let {
		label, items, headings, format = value => value.toLocaleString(pageLanguage()), max = 0, onselect, class: className, style, ...props
	}: BarListProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	const end = $derived(Math.max(max, ...items.flatMap(({value, before}) => [value ?? 0, before ?? 0])) || 1);

	const percent = (value: number) => `${value / end * 100}%`;
	const write = (value: number | null | undefined) => value === null || value === undefined ? '–' : format(value);
</script>

<table aria-label={label} {...rest} class={['bars', className]} style={styles(spacing, style)}>
	<thead>
		<tr>
			<td></td>
			<td></td>
			{#each headings as heading (heading)}<th scope="col">{heading}</th>{/each}
		</tr>
	</thead>

	<tbody>
		{#each items as {label, value, before, color, muted}, index (index)}
			<!-- The button is for the keyboard, the row for the mouse. -->
			<tr class={{muted, selectable: onselect}} onclick={() => onselect?.(index)}>
				<th scope="row">
					<span class="name">
						{#if color}
							<span class="dot" style="background-color:{tone(color, 'solid')}"></span>
						{/if}

						{#if onselect}
							<button type="button">{label}</button>
						{:else}
							{label}
						{/if}
					</span>
				</th>

				<td class="track">
					{#if value}
						<div class="bar" style="width:{percent(value)}"></div>
					{/if}

					{#if before}
						<div class="bar before" style="width:{percent(before)}"></div>
					{/if}
				</td>

				<td class="value">{write(value)}</td>

				{#if headings.length > 1}
					<td class="number">{write(before)}</td>
				{/if}
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.bars {
		width: 100%;
		border-collapse: collapse;
		color: var(--ui-text);
		font-family: var(--ui-font);
		font-size: var(--ui-font-size-sm);
		line-height: 1.15;
	}

	th,
	td {
		height: 30px;
		padding: 0;
		font-weight: 400;
		text-align: left;
		white-space: nowrap;
	}

	thead th {
		height: 20px;
		color: var(--ui-text-dimmed);
		font-size: var(--ui-font-size-xs);
	}

	thead th,
	.value,
	.number {
		padding-left: 14px;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}

	thead th:nth-child(3),
	.value {
		color: var(--ui-text-strong);
	}

	.value {
		font-weight: 600;
	}

	.number {
		color: var(--ui-text-dimmed);
	}

	.name {
		display: flex;
		align-items: center;
		padding-right: 14px;
	}

	/* The ring is for colours that are nearly the page's. */
	.dot {
		width: 10px;
		height: 10px;
		margin-right: 8px;
		border-radius: var(--ui-radius-xs);
		box-shadow: 0 0 0 1px var(--ui-border);
	}

	.track {
		width: 100%;
	}

	.bar {
		height: 11px;
		min-width: 2px;
		border-radius: 0 2px 2px 0;
		background-color: var(--ui-chart-1);
	}

	.muted .bar {
		background-color: var(--ui-chart-before);
	}

	.muted .value {
		color: var(--ui-text);
		font-weight: 400;
	}

	.before {
		height: 4px;
		margin-top: 2px;
		background-color: var(--ui-chart-before);
	}

	button {
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background-color: transparent;
		color: inherit;
		cursor: pointer;
		font: inherit;
	}

	button:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: 2px;
	}

	.selectable {
		-webkit-tap-highlight-color: transparent;
		cursor: pointer;
	}

	@media (hover: hover) {
		.selectable:hover {
			background-color: var(--ui-chart-shade);
		}
	}
</style>
