<!-- A row of choices with one label for all of them. Not exported. -->
<script lang="ts" module>
	import type {BoxProps, Length, Size} from '../style.js';

	/** What RadioGroup and ChipGroup have in common */
	export interface ChoicesProps extends Omit<BoxProps, 'onchange' | 'children' | 'color'> {
		/** Label. */
		label?: string;
		/** Size. */
		size?: Size;
		/** Gap between options. */
		spacing?: Length;
		/** Disables all options. */
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import Group from '../layout/Group.svelte';
	import {styles, takeSpacing} from '../style.js';
	import Label from './Label.svelte';

	let {label, size = 'sm', spacing, class: className, style, children, ...props}: Omit<ChoicesProps, 'disabled'> & Pick<BoxProps, 'children'> = $props();

	const labelID = $props.id();

	const box = $derived(takeSpacing(props));
</script>

<div aria-labelledby={label ? labelID : undefined} {...box.rest} class={['choices', className]} style={styles(`--label:var(--ui-font-size-${size})`, box.spacing, style)}>
	{#if label}
		<Label id={labelID}>{label}</Label>
	{/if}

	<Group {spacing}>
		{@render children?.()}
	</Group>
</div>

<style>
	.choices {
		box-sizing: border-box;
		color: var(--ui-text);
		font-family: var(--ui-font);
		font-size: 16px;
		line-height: 1.5;
	}
</style>
