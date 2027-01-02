<!--
	A card of a list that opens something, all of it one button. What else can be done with it stands at its right end. With a `start` it is a low row, one
	line high. Two variables colour it: `--ui-card-color`, full behind the `start` and a shade of it behind the rest, and `--ui-card-edge`, a line down its left end.
-->
<script lang="ts" module>
	import type {Snippet} from 'svelte';
	import type {HTMLButtonAttributes} from 'svelte/elements';
	import type {Color, Length, SpacingProps} from '../style.js';

	export interface ListCardProps extends HTMLButtonAttributes, Omit<SpacingProps, 'p'> {
		/** Padding. With `start`: `3px 10px`. */
		p?: Length;
		/** Content at the left end. Renders a low card. */
		start?: Snippet;
		/** Makes `start` part of the button. */
		startOpens?: boolean;
		/** `ActionIcon` elements at the right end. */
		actions?: Snippet;
		/** Outline colour. */
		outline?: Color;
		/** Ring around the card. */
		highlighted?: boolean;
		/** Dims the card and disables it, with `start` and `actions`. */
		loading?: boolean;
		/** Called on long press, after 0.5 s. */
		onhold?: () => void;
	}
</script>

<script lang="ts">
	import {hold} from '../press/hold.js';
	import {length, styles, takeSpacing, tone} from '../style.js';

	let {
		start, startOpens = false, p = start ? '3px 10px' : 'sm', actions, outline, highlighted = false, loading = false,
		onhold, class: className, style, children, ...props
	}: ListCardProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	/** Before the buttons in it, also when a key presses them */
	function stop(event: MouseEvent) {
		event.preventDefault();
		event.stopPropagation();
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	class={['card', {isLow: start, startOpens, highlighted, loading}, className]}
	onclickcapture={loading ? stop : undefined}
	style={styles(`--padding:${length(p)}`, outline && `outline:2px solid ${tone(outline, 'line')}`, spacing, style)}
>
	{#if start}
		<div class="start" {@attach onhold && hold(onhold)}>{@render start()}</div>
	{/if}

	<button type="button" {...rest} aria-busy={loading || undefined} class={['main', {hasActions: actions}]} data-press="around" {@attach onhold && hold(onhold)}>
		{@render children?.()}
	</button>

	{#if actions}
		<div class="actions">{@render actions()}</div>
	{/if}
</div>

<style>
	.card {
		box-sizing: border-box;
		position: relative;
		display: flex;
		border-radius: var(--ui-radius-sm);
		background-color: var(--ui-surface);
		color: var(--ui-text);
		outline-offset: -2px;
	}

	.highlighted {
		box-shadow: 0 0 0 3px var(--ui-text-strong);
	}

	/* Press has a shadow of its own. */
	.highlighted:global([data-pressed='in']) {
		box-shadow: inset 0 0 0 999px var(--ui-press), 0 0 0 3px var(--ui-text-strong);
	}

	/* Nothing in the first 0.2 s */
	.loading {
		pointer-events: none;
		animation: dim .2s .2s both;
	}

	@keyframes dim {
		to {
			opacity: .5;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.loading {
			animation-duration: 0s;
		}
	}

	.isLow {
		isolation: isolate;
		min-height: var(--ui-control-lg);
		border-radius: var(--ui-radius-nested);
	}

	/* A shade of its colour */
	.isLow::before,
	.isLow::after {
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		border-radius: inherit;
		pointer-events: none;
	}

	.isLow::before {
		z-index: -1;
		background-color: var(--ui-card-color, transparent);
		opacity: .34;
		transition: background-color .2s;
	}

	/* The line lies over the start. */
	.isLow::after {
		border-left: 5px solid var(--ui-card-edge, transparent);
	}

	/* At least as wide as high */
	.start {
		display: flex;
		flex: none;
		align-items: stretch;
		justify-content: center;
		min-width: var(--ui-control-lg);
		border-top-left-radius: inherit;
		border-bottom-left-radius: inherit;
		background-color: var(--ui-card-color, transparent);
		transition: background-color .2s;
		-webkit-touch-callout: none;
		-webkit-user-select: none;
		user-select: none;
	}

	/* The class twice, to win over the control */
	.start.start > :global(*) {
		box-sizing: content-box; /* a width it has is that of its text */
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: center;
		padding: 0 11px;
	}

	.main {
		-webkit-appearance: none;
		appearance: none;
		-webkit-tap-highlight-color: transparent;
		box-sizing: border-box;
		flex: 1;
		min-width: 0;
		padding: var(--padding);
		border: 0;
		border-radius: inherit;
		background: none;
		color: inherit;
		cursor: pointer;
		font: inherit;
		overflow-wrap: break-word;
		text-align: left;
		touch-action: manipulation;
		-webkit-touch-callout: none;
		-webkit-user-select: none;
		user-select: none;
	}

	.startOpens .main::before {
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
	}

	.startOpens .actions {
		position: relative;
	}

	.hasActions {
		padding-right: 4px;
	}

	.main:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: 2px;
	}

	.main:disabled {
		cursor: default;
	}

	/* Close to the edge: the icons have air of their own. */
	.actions {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 6px 6px 6px 0;
	}

	.isLow .actions {
		flex-direction: row;
		gap: 4px;
		padding: 0 4px;
	}

	@media (hover: hover) {
		.main:enabled:hover {
			background-color: var(--ui-table-hover);
		}
	}
</style>
