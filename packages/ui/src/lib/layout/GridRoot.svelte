<script lang="ts" module>
	import type {BoxProps, Length} from '../style.js';

	export interface GridProps extends BoxProps {
		/** Number of grid columns. */
		cols?: number;
		/** Gap between columns and rows. */
		spacing?: Length;
		/** Vertical alignment, as `align-items`. */
		align?: string;
	}
</script>

<script lang="ts">
	import {length, styles, takeSpacing} from '../style.js';

	let {cols = 12, spacing = 'md', align = 'stretch', class: className, style, children, ...props}: GridProps = $props();

	const box = $derived(takeSpacing(props));
</script>

<div
	{...box.rest}
	class={['grid', className]}
	style={styles(`--cols:${cols}`, `--spacing:${length(spacing)}`, `align-items:${align}`, box.spacing, style)}
>
	{@render children?.()}
</div>

<style>
	.grid {
		box-sizing: border-box;
		display: flex;
		flex-wrap: wrap;
		margin: calc(var(--spacing) / -2);
	}
</style>
