<script lang="ts" module>
	import type {BoxProps, Length} from '../style.js';

	export interface GroupProps extends BoxProps {
		/** Horizontal alignment. */
		position?: 'left' | 'center' | 'right' | 'apart';
		/** Vertical alignment, as `align-items`. */
		align?: string;
		/** Gap. */
		spacing?: Length;
		/** Gap between rows. Default: `spacing`. */
		rowSpacing?: Length;
		/** Equal widths, full width in total. */
		grow?: boolean;
		/** Disables wrapping. */
		noWrap?: boolean;
	}
</script>

<script lang="ts">
	import {length, styles, takeSpacing} from '../style.js';

	let {
		position = 'left', align = 'center', spacing = 'md', rowSpacing, grow = false, noWrap = false,
		class: className, style, children, ...props
	}: GroupProps = $props();

	const box = $derived(takeSpacing(props));
</script>

<div
	{...box.rest}
	class={['group', position, {grow, noWrap}, className]}
	style={styles(`align-items:${align}`, `gap:${length(spacing)}`, rowSpacing !== undefined && `row-gap:${length(rowSpacing)}`, box.spacing, style)}
>
	{@render children?.()}
</div>

<style>
	.group {
		box-sizing: border-box;
		display: flex;
		flex-wrap: wrap;
	}

	.noWrap {
		flex-wrap: nowrap;
	}

	.center {
		justify-content: center;
	}

	.right {
		justify-content: flex-end;
	}

	.apart {
		justify-content: space-between;
	}

	.group > :global(*) {
		box-sizing: border-box;
	}

	/* The class twice, to win over the width a child gives itself. */
	.grow.grow > :global(*) {
		flex: 1 1 0;
		min-width: 0;
	}
</style>
