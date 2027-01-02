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

	/** The sign is at the left then: the word ends where the numbers below it end. */
	const isNumber = $derived(![undefined, null, false].includes(rest['data-number' as keyof typeof rest] as undefined));

	function sort() {
		value = nextSort(value, column);
		onchange?.(value);
	}
</script>

{#snippet sign()}
	<svg class={['sign', direction]} width="10" height="14" viewBox="0 0 10 14" aria-hidden="true">
		<path class="up" d="M2 5l3-3.5l3 3.5z"/>
		<path class="down" d="M2 9l3 3.5l3-3.5z"/>
	</svg>
{/snippet}

<!-- No line breaks at a word joiner: the sign stays with the word. -->
{#snippet place()}<span class="place" aria-hidden="true">&NoBreak;{@render sign()}</span>{/snippet}

{#snippet button()}
	<button type="button" aria-label={label} class={['sort', {fills: !end}]} onclick={sort}>
		{#if children}<span class="words">{#if isNumber}{@render place()}{/if}{@render children()}{#if !isNumber}{@render place()}{/if}</span>{:else}{@render sign()}{/if}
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

	/* It covers the padding of the cell. */
	.sort {
		-webkit-appearance: none;
		appearance: none;
		-webkit-tap-highlight-color: transparent;
		box-sizing: border-box;
		flex: none;
		display: block;
		max-width: calc(100% + 16px);
		margin: -8px;
		padding: 8px;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background: none;
		color: inherit;
		cursor: pointer;
		font: inherit;
		line-height: inherit;
		overflow-wrap: inherit;
		text-align: inherit;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
		white-space: inherit;
	}

	.fills {
		width: calc(100% + 16px);
	}

	/* The sign is beside the last word, also on a second line. It takes 6px, and lies over the padding of the cell with the rest. */
	.words {
		padding-right: 6px;
	}

	.title[data-number] .words {
		padding-right: 0;
		padding-left: 6px;
	}

	.line .words {
		padding-right: 8px;
	}

	.sign {
		display: block;
		fill: currentColor;
		stroke: currentColor;
		stroke-linejoin: round;
	}

	.place {
		position: relative;
	}

	.place .sign {
		position: absolute;
		top: 50%;
		left: 4px;
		margin-top: -7px;
	}

	.title[data-number] .place .sign {
		right: 4px;
		left: auto;
	}

	.sign path {
		opacity: var(--sign, .35);
	}

	.ascending .up,
	.descending .down {
		fill: var(--ui-accent-line);
		stroke: var(--ui-accent-line);
		opacity: 1;
	}

	.sort:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: -2px;
	}

	@media (hover: hover) {
		.sort:hover {
			color: var(--ui-text-strong);
		}

		.sort:hover .sign:not(.ascending, .descending) path {
			opacity: .8;
		}
	}
</style>
