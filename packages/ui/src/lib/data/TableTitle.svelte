<!-- The title of a column that sorts: a click is ascending, the next one descending, the third gives back the order of the page. -->
<script lang="ts" module>
	import type {Snippet} from 'svelte';
	import type {HTMLThAttributes} from 'svelte/elements';
	import type {TableSort} from './sort.js';

	export interface TableTitleProps extends Omit<HTMLThAttributes, 'onchange'> {
		/** Name of the column. */
		column: string;
		/** Sorted column and direction, shared by all titles of the table. `undefined`: not sorted. */
		value?: TableSort;
		/** Called with the new value. */
		onchange?: (value: TableSort | undefined) => void;
		/** Accessible name of a title without text. */
		label?: string;
		/** Content beside the button, e.g. a filter. */
		end?: Snippet;
	}
</script>

<script lang="ts">
	import {nextSort} from './sort.js';

	let {column, value = $bindable(), onchange, label, end, class: className, children, ...rest}: TableTitleProps = $props();

	const direction = $derived(value?.column === column ? value.direction : undefined);

	function sort() {
		value = nextSort(value, column);
		onchange?.(value);
	}
</script>

{#snippet button()}
	<button type="button" aria-label={label} class={['sort', {fills: !end}]} onclick={sort}>
		{#if children}<span class="words">{@render children()}</span>{/if}

		<svg class={['sign', direction]} width="10" height="14" viewBox="7 3 10 18" fill="none" aria-hidden="true">
			<path class="up" d="m8 9l4-4l4 4"/>
			<path class="down" d="m8 15l4 4l4-4"/>
		</svg>
	</button>
{/snippet}

<th {...rest} aria-sort={direction} class={['title', className]}>
	{#if end}
		<div class="line">
			{#if children}{@render button()}{/if}
			{@render end()}
			{#if !children}{@render button()}{/if}
		</div>
	{:else}
		{@render button()}
	{/if}
</th>

<style>
	.line {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.title[data-number] .line {
		justify-content: flex-end;
	}

	.sort {
		-webkit-appearance: none;
		appearance: none;
		-webkit-tap-highlight-color: transparent;
		position: relative;
		display: flex;
		flex: none;
		align-items: center;
		gap: 6px;
		max-width: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-xs);
		background: none;
		color: inherit;
		cursor: pointer;
		font: inherit;
		text-align: inherit;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
	}

	/* The whole cell sorts, with its padding. */
	.fills {
		width: 100%;
	}

	.sort::after {
		content: '';
		position: absolute;
		top: -8px;
		right: -8px;
		bottom: -8px;
		left: -8px;
	}

	/* The word ends where the numbers below it end. */
	.title[data-number] .sort {
		flex-direction: row-reverse;
	}

	.words {
		min-width: 0;
	}

	.sign {
		flex: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2.5;
	}

	.sign path {
		opacity: var(--sign, .35);
	}

	.ascending .up,
	.descending .down {
		opacity: 1;
		stroke: var(--ui-accent-line);
	}

	.sort:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: 2px;
	}

	@media (hover: hover) {
		.sort:hover {
			color: var(--ui-text-strong);
		}

		.sort:hover path {
			opacity: 1;
		}
	}
</style>
