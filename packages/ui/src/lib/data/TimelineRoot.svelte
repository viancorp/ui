<script lang="ts" module>
	import type {HTMLOlAttributes} from 'svelte/elements';
	import type {SpacingProps} from '../style.js';

	export interface TimelineProps extends HTMLOlAttributes, SpacingProps {}
</script>

<script lang="ts">
	import {styles, takeSpacing} from '../style.js';

	let {class: className, style, children, ...props}: TimelineProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));
</script>

<ol {...rest} class={['timeline', className]} style={styles(spacing, style)}>
	{@render children?.()}
</ol>

<style>
	.timeline {
		box-sizing: border-box;
		margin: 0;
		padding: 0 0 0 12px;
		list-style: none;
	}
</style>
