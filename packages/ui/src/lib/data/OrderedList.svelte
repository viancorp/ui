<!-- Rows in an order that the user sets: one place up or down, or to a place by its number. Nothing has to be dragged. -->
<script lang="ts" module>
	import type {Snippet} from 'svelte';
	import type {HTMLOlAttributes} from 'svelte/elements';
	import type {SpacingProps} from '../style.js';

	export interface OrderedListProps<Item> extends Omit<HTMLOlAttributes, 'children'>, SpacingProps {
		/** Items, in order. */
		items: readonly Item[];
		/** Unique key of an item. */
		getKey: (item: Item) => string | number;
		/** Accessible name of an item. */
		getLabel: (item: Item) => string;
		/** Called with the old and the new index. Has to update `items`. */
		onmove: (from: number, to: number) => void;
		/** Content of a row. */
		children: Snippet<[Item]>;
	}
</script>

<script lang="ts" generics="Item">
	import {flip} from 'svelte/animate';
	import {prefersReducedMotion} from 'svelte/motion';
	import {styles, takeSpacing} from '../style.js';
	import {RowOrder} from './row-order.svelte.js';
	import RowPlace from './RowPlace.svelte';

	let {items, getKey, getLabel, onmove, children, class: className, style, ...props}: OrderedListProps<Item> = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	const order = new RowOrder({
		getKeys: () => items.map(getKey),
		onmove: (from, to) => onmove(from, to),
	});
</script>

<ol {...rest} class={['list', className]} style={styles(spacing, style)}>
	{#each items as item (getKey(item))}
		{const key = $derived(getKey(item))}

		<li data-moved={order.isMoved(key)} animate:flip={{duration: prefersReducedMotion.current ? 0 : 150}}>
			<RowPlace {key} label={getLabel(item)} {order}/>

			<div class="content">
				{@render children(item)}
			</div>
		</li>
	{/each}
</ol>

<style>
	.list {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 0;
		padding: 0;
		color: var(--ui-text);
		font-family: var(--ui-font);
		list-style: none;
	}

	li {
		box-sizing: border-box;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: 12px;
		padding: 4px 12px 4px 4px;
		border-left: 3px solid transparent;
		border-radius: var(--ui-radius-sm);
		background-color: var(--ui-surface);
		/* The app may have a bar at the top that stays. */
		scroll-margin: 100px 0 20px;
	}

	[data-moved='true'] {
		border-left-color: var(--ui-accent-solid);
	}

	/* Below the arrows where it has no room beside them */
	.content {
		flex: 1 1 160px;
		min-width: 0;
	}
</style>
