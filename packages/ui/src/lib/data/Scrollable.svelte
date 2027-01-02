<!-- A part of a page or a window that scrolls on its own. A `TopBar` in it stays at its top, and so do the titles of a `Table`. -->
<script lang="ts" module>
	import type {BoxProps, Length} from '../style.js';

	interface Shared extends BoxProps {
		/** Hides the scrollbars. */
		noScrollbars?: boolean;
		/** Horizontal scrolling. */
		sideways?: boolean;
		/** Extends to the edges of the page or window. */
		toEdge?: boolean;
	}

	interface Filling {
		/** Takes the remaining height of the page, full-screen window or `Stack fits`. */
		fills: true;
		height?: undefined;
		atLeast?: undefined;
	}

	interface Sized {
		/** Height. `auto`: height of the content. */
		height: Length;
		fills?: false;
		atLeast?: undefined;
	}

	interface Yielding {
		height: 'auto';
		fills?: false;
		/** Minimum height in pixels, at most 40vh. Only with `height="auto"` in a `Stack fits`. */
		atLeast?: number;
	}

	export type ScrollableProps = Shared & (Filling | Sized | Yielding);
</script>

<script lang="ts">
	import {onMount} from 'svelte';
	import {keepsPlace} from '../layout/page-lists.js';
	import {type Bar, needsColumn, setPlace} from '../layout/place.js';
	import {length, styles, takeSpacing} from '../style.js';

	let {
		height, fills = false, atLeast, noScrollbars = false, sideways = false, toEdge = false,
		class: className, style, children, ...props
	}: ScrollableProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	let bar = $state<Bar>();
	setPlace({kind: 'list', setBar: next => bar = next});

	let element: HTMLElement;

	onMount(() => {
		if (fills || toEdge || atLeast) needsColumn(element, `Scrollable ${fills ? 'fills' : toEdge ? 'toEdge' : 'atLeast'}`);
	});

	let offsetHeight = $state(0);
	let lastHeight = 0;

	// Its upper end moves when it gives way. What is in it does not: a button there is often clicked twice.
	$effect(() => {
		if (atLeast) element.scrollTop += lastHeight - offsetHeight;
		lastHeight = offsetHeight;
	});
</script>

<div
	{...rest}
	bind:this={element}
	bind:offsetHeight
	{@attach fills && keepsPlace}
	class={['scrollable', {fills, givesWay: atLeast, toEdge, noScrollbars, sideways, hasStickyBar: bar?.isSticky}, className]}
	data-list={fills ? '' : undefined}
	style={styles(height !== undefined && `height:${length(height)}`, !!atLeast && `--at-least:${atLeast}px`, bar && `--bar-height:${bar.height}px`, spacing, style)}
>
	{@render children?.()}
</div>

<style>
	.scrollable {
		box-sizing: border-box;
		--edge-top: 0px;
		--edge-side: 0px;
		--edge-end: var(--ui-space-xs);
		--edge-bottom: 0px;
		--bar-above: var(--ui-bar-below);
		--bar-below: var(--ui-bar-below);
		--bar-end: var(--edge-end);
		--bar-top: 0px;
		--room: none;
		--room-height: auto;
		--stay-top: 0px;
		--stay-bottom: 0px;
		--stay-left: 0px;
		--ui-table-header-top: 0px;
		position: relative; /* what lies over its contents scrolls with them */
		padding-right: var(--edge-end);
		overflow-x: hidden;
		overflow-y: auto;
		scrollbar-gutter: stable; /* what is in it keeps its width when the bar comes */
	}

	.hasStickyBar {
		--stay-top: var(--bar-height);
		--ui-table-header-top: var(--bar-height);
		scroll-padding-top: var(--bar-height);
	}

	.sideways {
		overflow-x: auto;
	}

	.fills {
		flex: 1 1 var(--fill);
		min-height: var(--fill-least);
		overscroll-behavior: contain;
	}

	/* The rest of a column has the height it says. */
	:global([data-column]) > .scrollable:not(.fills, .givesWay) {
		flex: none;
	}

	.givesWay {
		flex: 0 1000 auto;
		min-height: min(var(--at-least), 40vh);
		overscroll-behavior: contain;
	}

	/* The padding of its place is its own then, but for the part that its scrollbar takes. */
	.toEdge {
		--edge-side: inherit;
		--edge-end: calc(var(--edge-side) - var(--ui-scrollbar-size));
		--stay-left: calc(-1 * var(--edge-side));
		box-sizing: border-box;
		margin-right: calc(-1 * var(--edge-side));
		margin-left: calc(-1 * var(--edge-side));
		padding-left: var(--edge-side);
	}

	.toEdge:last-child {
		--edge-bottom: inherit;
		margin-bottom: calc(-1 * var(--edge-bottom));
		padding-bottom: var(--edge-bottom);
	}

	/* An ActionBar lies over a list that fills the page. The list keeps its height, and scrolls further. */
	:global(main[data-column]) > .fills:last-child {
		margin-bottom: calc(-1 * var(--edge-bottom) - var(--ui-action-bar));
		padding-bottom: calc(var(--edge-bottom) + var(--ui-action-bar));
	}

	.noScrollbars {
		scrollbar-width: none;
	}

	.noScrollbars::-webkit-scrollbar {
		display: none;
	}

	/* A phone has its own, over what scrolls. */
	@media not all and (pointer: coarse) and (max-width: 600px) {
		.scrollable:not(.noScrollbars)::-webkit-scrollbar {
			width: var(--ui-scrollbar-size);
			height: var(--ui-scrollbar-size);
		}

		.scrollable::-webkit-scrollbar-track {
			border-radius: 20px;
			background-color: var(--ui-scrollbar-track);
		}

		.scrollable::-webkit-scrollbar-thumb {
			border-radius: 20px;
			background-color: var(--ui-scrollbar);
		}

		/* Where the two of one that is `sideways` meet. The browser's own is white. */
		.scrollable::-webkit-scrollbar-corner {
			background-color: transparent;
		}
	}

	@media (pointer: coarse) and (max-width: 600px) {
		.scrollable {
			--edge-end: 0px;
		}

		.toEdge {
			--edge-end: var(--edge-side);
		}
	}
</style>
