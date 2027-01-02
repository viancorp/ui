<script lang="ts" module>
	import type {BoxProps, Length} from '../style.js';

	export interface SkeletonProps extends BoxProps {
		/** Covers the content. */
		visible?: boolean;
		/** Width. */
		width?: Length;
		/** Height. */
		height?: Length;
		/** Aspect ratio, e.g. `3 / 2`. */
		ratio?: number | string;
		/** Corner radius. */
		radius?: Length;
	}
</script>

<script lang="ts">
	import {length, styles, takeSpacing} from '../style.js';

	let {visible = true, width = '100%', height = 'auto', ratio, radius = 'sm', class: className, style, children, ...props}: SkeletonProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));
</script>

<div
	{...rest}
	aria-busy={visible}
	class={['skeleton', {visible}, className]}
	inert={visible}
	style={styles(`width:${length(width)}`, `height:${length(height)}`, ratio !== undefined && `aspect-ratio:${ratio}`, `--radius:${length(radius, 'radius')}`, spacing, style)}
>
	{@render children?.()}
</div>

<style>
	.skeleton {
		box-sizing: border-box;
		position: relative;
		isolation: isolate; /* what lies over it on the page stays there */
		overflow: hidden;
	}

	.visible {
		border-radius: var(--radius);
	}

	.visible::before,
	.visible::after {
		content: '';
		position: absolute;
		z-index: 10;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		background-color: var(--ui-background);
	}

	.visible::after {
		background-color: var(--ui-border);
		animation: breathe 1.8s ease-in-out infinite; /* as slowly as SkeletonRows */
	}

	@keyframes breathe {
		from,
		to {
			opacity: .4;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.visible::after {
			opacity: .7;
			animation: none;
		}
	}
</style>
