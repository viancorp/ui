<!-- What the colours and signs of a page mean. -->
<script lang="ts" module>
	import type {HTMLAttributes} from 'svelte/elements';
	import type {Length, SpacingProps} from '../style.js';

	export interface LegendProps extends HTMLAttributes<HTMLUListElement>, SpacingProps {
		/** Horizontal gap between items. */
		spacing?: Length;
	}
</script>

<script lang="ts">
	import {length, styles, takeSpacing} from '../style.js';

	let {spacing = 'md', class: className, style, children, ...props}: LegendProps = $props();

	const box = $derived(takeSpacing(props));
</script>

<!-- Without the role Safari sees no list: it has no dots. -->
<!-- svelte-ignore a11y_no_redundant_roles -->
<ul role="list" {...box.rest} class={['legend', className]} style={styles(`column-gap:${length(spacing)}`, box.spacing, style)}>
	{@render children?.()}
</ul>

<style>
	.legend {
		box-sizing: border-box;
		display: flex;
		flex-wrap: wrap;
		row-gap: 8px;
		margin: 0;
		padding: 0;
		color: var(--ui-text);
		font-family: var(--ui-font);
		font-size: var(--ui-font-size-sm);
		line-height: 20px;
		list-style: none;
	}
</style>
