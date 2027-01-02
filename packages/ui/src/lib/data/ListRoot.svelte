<!-- A few lines below one another, with a rule between them, each a `List.Item`. For a card or a window: what has columns is a `Table`. -->
<script lang="ts" module>
	import type {HTMLAttributes} from 'svelte/elements';
	import type {SpacingProps} from '../style.js';

	export interface ListProps extends HTMLAttributes<HTMLUListElement>, SpacingProps {
		/** Number of placeholder lines while loading. */
		loading?: number | false;
	}

	/** Texts are not equally long. The same ones each time, neighbours differ. */
	const WIDTHS = [46, 62, 38, 54];
</script>

<script lang="ts">
	import {styles, takeSpacing} from '../style.js';
	import ListItem from './ListItem.svelte';

	let {loading = false, class: className, style, children, ...props}: ListProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));
</script>

<ul {...rest} aria-busy={Boolean(loading) || undefined} class={['list', {loading}, className]} style={styles(spacing, style)}>
	{#if loading}
		{#each {length: loading}, line (line)}
			<!-- They fade: how many there will be is not known. -->
			<ListItem aria-hidden="true" style="opacity:{1 - line / loading}"><div class="shape" style:width="{WIDTHS[line % WIDTHS.length]}%"></div></ListItem>
		{/each}
	{:else}
		{@render children?.()}
	{/if}
</ul>

<style>
	.list {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		color: var(--ui-text);
		font-family: var(--ui-font);
		font-size: var(--ui-font-size-md);
		line-height: 1.25;
		list-style: none;
	}

	/* A line has room above and below its text, and its ground 8px around it. At the edge of a card that is not added to the card's own padding. */
	:global([data-card]) > .list:first-child {
		margin-top: -8px;
	}

	:global([data-card]) > .list:last-child {
		margin-bottom: -8px;
	}

	/* What is quick to load never shows them. */
	.loading > :global(*) {
		animation: appear .25s ease-out .2s backwards;
	}

	.shape {
		height: 10px;
		border-radius: 5px;
		background-color: var(--ui-skeleton);
		animation: breathe 1.8s ease-in-out infinite;
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}

	@keyframes breathe {
		50% {
			opacity: .45;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.shape {
			animation: none;
		}
	}
</style>
