<!-- A part of a card that reaches its edges, for an image for example. -->
<script lang="ts">
	import {type BoxProps, styles, takeSpacing} from '../style.js';

	let {class: className, style, children, ...props}: BoxProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));
</script>

<div {...rest} class={['section', className]} style={styles(spacing, style)}>
	{@render children?.()}
</div>

<style>
	.section {
		box-sizing: border-box;
		margin: 0 calc(-1 * var(--padding));
	}

	.section:first-child {
		margin-top: calc(-1 * var(--padding));
	}

	.section:last-child {
		margin-bottom: calc(-1 * var(--padding));
	}
</style>
