<!-- The place of a row, as a number that can be changed, and two arrows. `OrderedList` has it in its rows, a table needs a cell for it. -->
<script lang="ts" module>
	import type {BoxProps} from '../style.js';
	import type {RowOrder} from './row-order.svelte.js';

	export interface RowPlaceProps extends Omit<BoxProps, 'children'> {
		/** Shared by all rows of the table. */
		order: RowOrder;
		/** Key of the row, as in `getKeys`. */
		key: string | number;
		/** Accessible name of the row. */
		label: string;
		/** Arrows side by side. */
		low?: boolean;
	}
</script>

<script lang="ts">
	import Icon from '../icons/Icon.svelte';
	import {modals} from '../modals/modals.js';
	import {styles, takeSpacing} from '../style.js';
	import {getTexts} from '../texts.svelte.js';

	let {order, key, label, low = false, class: className, style, ...props}: RowPlaceProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	const index = $derived(order.keys.indexOf(key));

	async function askPlace(button: HTMLButtonElement) {
		const wanted = await modals.prompt(getTexts().place, {initialValue: index + 1, isNumber: true, min: 1, max: order.keys.length});

		if (wanted !== undefined) order.moveTo(wanted - 1, button, key);
	}
</script>

<div {...rest} class={['place', {low}, className]} data-place style={styles(spacing, style)}>
	<button type="button" aria-label="{getTexts().place} {index + 1}: {label}" onclick={event => askPlace(event.currentTarget)}>{index + 1}</button>

	<div class="arrows">
		<button type="button" aria-label="{getTexts().moveUp}: {label}" class="arrow" disabled={index === 0} onclick={event => order.moveBy(-1, event, key)}>
			<Icon name="chevronUp" size={22}/>
		</button>
		<button type="button" aria-label="{getTexts().moveDown}: {label}" class="arrow" disabled={index === order.keys.length - 1} onclick={event => order.moveBy(1, event, key)}>
			<Icon name="chevronDown" size={22}/>
		</button>
	</div>
</div>

<style>
	.place {
		box-sizing: border-box;
		flex: none;
		display: flex;
		align-items: center;
	}

	.low .arrows {
		display: flex;
	}

	button {
		-webkit-appearance: none;
		appearance: none;
		-webkit-tap-highlight-color: transparent;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 28px;
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background: none;
		color: var(--ui-text-dimmed);
		cursor: pointer;
		font: inherit;
		font-variant-numeric: tabular-nums;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
	}

	.low button {
		width: 28px;
	}

	.arrow {
		color: var(--ui-text);
	}

	button:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: -2px;
	}

	.arrow:disabled {
		cursor: default;
		opacity: .25;
	}

	@media (hover: hover) {
		button:not(:disabled):hover {
			background-color: var(--ui-hover);
		}
	}

	/* Large enough for a finger, and no higher than that */
	@media (pointer: coarse) and (max-width: 600px) {
		.arrows {
			display: flex;
		}

		.place button {
			width: 44px;
			height: 44px;
		}
	}
</style>
