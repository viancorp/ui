<!--
	A line that opens to show more. Several in a row are independent of each other.
	Sizes and colours from svelteui, MIT, Copyright (c) 2022 Kamell. See THIRD-PARTY.md.
-->
<script lang="ts" module>
	import type {Snippet} from 'svelte';
	import type {HTMLDetailsAttributes} from 'svelte/elements';
	import type {SpacingProps} from '../style.js';

	export interface AccordionProps extends HTMLDetailsAttributes, SpacingProps {
		/** Header. Always visible. */
		control: Snippet;
		/** `filled`: background while open, on phones always. `default`: border below. */
		variant?: 'default' | 'filled';
		/** Open state. */
		open?: HTMLDetailsAttributes['open'];
	}
</script>

<script lang="ts">
	import Icon from '../icons/Icon.svelte';
	import {styles, takeSpacing} from '../style.js';

	let {control, open = $bindable(), variant = 'default', class: className, style, children, ...props}: AccordionProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));
</script>

<details {...rest} bind:open class={['accordion', variant, className]} style={styles(spacing, style)}>
	<summary>
		<div class="control">{@render control()}</div>
		<span class="chevron"><Icon name="chevronDown" size={18}/></span>
	</summary>

	<div class="panel">
		{@render children?.()}
	</div>
</details>

<style>
	.accordion {
		box-sizing: border-box;
		color: var(--ui-text);
		font-family: var(--ui-font);
	}

	.default {
		border-bottom: 1px solid var(--ui-border);
	}

	.filled {
		border-radius: var(--ui-radius-sm);
	}

	.filled[open] {
		background-color: var(--ui-surface);
	}

	summary {
		-webkit-tap-highlight-color: transparent;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		gap: 20px;
		min-height: 52px; /* whether there is a text or a Title in it */
		padding: 16px;
		border-radius: var(--ui-radius-sm);
		cursor: pointer;
		font-size: var(--ui-font-size-md);
		line-height: 1.25;
		list-style: none;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: -2px;
	}

	@media (hover: hover) {
		.default summary:hover {
			background-color: var(--ui-surface);
		}

		.filled summary:hover {
			background-color: var(--ui-table-hover);
		}
	}

	.control {
		flex: 1;
		min-width: 0;
	}

	.chevron {
		display: flex;
		justify-content: center;
		width: 24px;
		transition: transform 200ms ease;
	}

	[open] .chevron {
		transform: rotate(180deg);
	}

	.panel {
		padding: 16px;
		line-height: 1.5;
	}

	/* On a phone it is seen from the start that there is something to open. */
	@media (pointer: coarse) and (max-width: 600px) {
		.filled {
			background-color: var(--ui-surface);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.chevron {
			transition: none;
		}
	}
</style>
