<script lang="ts" module>
	import type {HTMLInputAttributes} from 'svelte/elements';
	import type {FieldProps} from './field.js';
	import type {NumberLimits} from './number.js';

	export interface NumberInputProps<Nullable extends boolean = false> extends
		Omit<HTMLInputAttributes, 'value' | 'onchange' | 'min' | 'max' | 'step' | 'type' | 'size' | keyof FieldProps>,
		FieldProps,
		NumberLimits {
		/** Number. */
		value?: number | null;
		/** Called with the new number on Enter, blur or step. */
		onchange?: (value: Nullable extends true ? number | null : number) => void;
		/** Allows an empty field, returned as `null`. Without it an emptied field is invalid. */
		nullable?: Nullable;
		/** Step size. */
		step?: number;
		/** `arrows` in the field, `sides`: one button on each side, `large`: large number between two buttons. On phones, `arrows` is `sides`. */
		buttons?: 'arrows' | 'sides' | 'large' | 'none';
		/** Display format while not focused. */
		format?: (value: number) => string;
		/** Language of the number format. */
		locale?: string;
	}
</script>

<script lang="ts" generics="Nullable extends boolean = false">
	import {type Snippet, untrack} from 'svelte';
	import ActionIcon from '../buttons/ActionIcon.svelte';
	import Icon from '../icons/Icon.svelte';
	import {pageLanguage} from '../language.js';
	import {onPhone} from '../phone.js';
	import {styles} from '../style.js';
	import {getTexts} from '../texts.svelte.js';
	import {endEntry, splitField} from './field.js';
	import Field from './Field.svelte';
	import {fitNumber, formatNumber, numberKeyboard, readNumber} from './number.js';

	let {
		value = $bindable(), onchange, nullable, min, max, step = 1, precision, buttons = 'arrows', format, locale = pageLanguage(),
		rightSection, onblur, onfocus, oninput, onkeydown, ...props
	}: NumberInputProps<Nullable> = $props();

	let input: HTMLInputElement;

	/** What is in the field while someone types, and after it was refused. Nobody else hears of it. */
	let typed = $state<string>();
	let hasFocus = $state(false);
	/** Why it was refused */
	let fault = $state<string>();

	const {field, rest} = $derived(splitField(props));

	const texts = $derived(getTexts());
	const locked = $derived(Boolean(props.disabled || props.readonly));
	/** Arrows are too small for a thumb. */
	const place = $derived(buttons === 'arrows' && onPhone.current && !locked ? 'sides' : buttons);
	const hasArrows = $derived(place === 'arrows' && !locked);
	const limits = $derived({min, max, precision});
	/** Is new only when the number is: a store in an app without runes gives the same one again with every change of its other fields. */
	const given = $derived(value);
	const shown = $derived(value == null ? '' : formatNumber(value, locale, precision));
	const formatted = $derived(value != null && format && !hasFocus ? format(value) : shown);

	const isLowest = $derived(value != null && min !== undefined && value <= min);
	const isHighest = $derived(value != null && max !== undefined && value >= max);

	// A form in the page is not sent with it, and `fieldsAreValid` finds it.
	$effect(() => input.setCustomValidity(fault ?? ''));

	// A number from outside takes the place of a refused one. One that can't be corrected any more is forgotten.
	$effect(() => {
		void [given, locked];
		untrack(() => fault && forget());
	});

	function forget() {
		typed = undefined;
		fault = undefined;
	}

	function set(next: number | null) {
		forget();

		if (next === (value ?? null)) return;

		value = next;
		onchange?.(next as Nullable extends true ? number | null : number);
	}

	/** It becomes a plain number under the cursor, and the next one takes its place. */
	function focus() {
		hasFocus = true;
		// Only after the click has put the cursor somewhere
		if (format) setTimeout(() => hasFocus && input.select());
	}

	function finish() {
		// Not touched, or typed back to what it was
		if (typed === undefined || typed === shown) return forget();

		if (!typed.trim()) {
			if (nullable) return set(null);
			if (value == null) return forget();
		}

		const entry = readNumber(typed, limits, locale);

		if (entry.fault === undefined) set(entry.number);
		else fault = entry.fault;
	}

	function stepBy(direction: 1 | -1) {
		const entry = readNumber(typed ?? '', limits, locale);
		const from = entry.fault === undefined ? entry.number : value ?? 0;

		set(fitNumber(from + direction * step, limits));
	}

	function keydown(event: KeyboardEvent & {currentTarget: HTMLElement}) {
		if (event.key === 'Enter') finish();
		endEntry(event, typed !== undefined, forget);

		if (buttons === 'none' || event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;

		event.preventDefault();
		if (!event.repeat && !locked) stepBy(event.key === 'ArrowUp' ? 1 : -1);
	}
</script>

{#snippet arrows()}
	{#if rightSection}
		<div class="own">{@render rightSection()}</div>
	{/if}

	<div class={['arrows', field.size ?? 'sm']}>
		<button type="button" tabindex="-1" aria-hidden="true" disabled={isHighest} onclick={() => stepBy(1)}></button>
		<button type="button" tabindex="-1" aria-hidden="true" disabled={isLowest} onclick={() => stepBy(-1)}></button>
	</div>
{/snippet}

{#snippet sides(frame: Snippet)}
	<div class="sides">
		{@render side('minus', texts.decrease, -1, isLowest)}
		<div class="middle">{@render frame()}</div>
		{@render side('plus', texts.increase, 1, isHighest)}
	</div>
{/snippet}

{#snippet large(frame: Snippet)}
	<div class="large">
		{@render wideButton('minus', texts.decrease, -1, isLowest)}
		<div class="number">{@render frame()}</div>
		{@render wideButton('plus', texts.increase, 1, isHighest)}
	</div>
{/snippet}

{#snippet wideButton(name: 'minus' | 'plus', label: string, direction: 1 | -1, isAtLimit: boolean)}
	<button type="button" aria-label={label} class="step" disabled={locked || isAtLimit} onclick={() => stepBy(direction)}><Icon {name}/></button>
{/snippet}

{#snippet side(name: 'minus' | 'plus', label: string, direction: 1 | -1, isAtLimit: boolean)}
	<ActionIcon
		color="dark"
		disabled={locked || onPhone.current && isAtLimit}
		{label}
		onclick={() => stepBy(direction)}
		style={styles(
			// As high as the field, and on a phone like one
			'--size:var(--height)',
			onPhone.current && 'border:1px solid var(--ui-field-border)',
			onPhone.current && isAtLimit && 'background-color:transparent;color:var(--ui-text-faint)',
		)}
		variant="filled"
	>
		<Icon {name}/>
	</ActionIcon>
{/snippet}

<Field
	{...field}
	around={place === 'sides' ? sides : place === 'large' ? large : undefined}
	error={fault ?? field.error}
	filled={place === 'sides' && !onPhone.current}
	rightSection={hasArrows ? arrows : rightSection}
>
	{#snippet control(attributes)}
		<input
			type="text"
			role="spinbutton"
			autocomplete="off"
			inputmode={numberKeyboard(limits)}
			{...rest}
			{...attributes}
			bind:this={input}
			class={{isCounted: place === 'sides'}}
			aria-valuemin={min}
			aria-valuemax={max}
			aria-valuenow={value ?? undefined}
			aria-valuetext={formatted}
			onblur={event => {
				finish();
				hasFocus = false;
				onblur?.(event);
			}}
			onfocus={event => {
				focus();
				onfocus?.(event);
			}}
			oninput={event => {
				typed = event.currentTarget.value;
				fault = undefined;
				oninput?.(event);
			}}
			onkeydown={event => {
				keydown(event);
				onkeydown?.(event);
			}}
			value={typed ?? formatted}
		/>
	{/snippet}
</Field>

<style>
	.sides {
		display: flex;
		align-items: center;
		gap: 5px;
		text-align: center;
	}

	.large {
		display: flex;
		align-items: stretch;
		gap: 8px;
	}

	.number {
		flex: 1;
		min-width: 0;
		text-align: center;
	}

	/* A number on the page, until someone types in it */
	.number > :global(.frame) {
		min-height: var(--ui-control-xl);
		color: var(--ui-text-strong);
		font-size: 38px;
		font-variant-numeric: tabular-nums;
		font-weight: 700;
	}

	.number > :global(.frame:not(:focus-within, .invalid)) {
		border-color: transparent;
		background-color: transparent;
	}

	.number > :global(.frame.invalid) {
		color: var(--ui-error);
	}

	.number > :global(.frame > input) {
		padding: 0;
		font-weight: inherit;
	}

	.step {
		-webkit-appearance: none;
		appearance: none;
		-webkit-tap-highlight-color: transparent;
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 64px;
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background-color: var(--ui-gray-fill);
		color: var(--ui-gray-on);
		cursor: pointer;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
	}

	.step:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: 2px;
	}

	.step:active {
		transform: translateY(1px);
	}

	/* It does not show at once: what is saved or loaded quickly makes nothing flicker. */
	.step:disabled {
		background-color: transparent;
		color: var(--ui-text-faint);
		cursor: default;
		animation: rest .2s;
	}

	@keyframes rest {
		from,
		to {
			background-color: var(--ui-gray-fill);
			color: var(--ui-gray-on);
		}
	}

	.own {
		display: flex;
		align-items: center;
		padding: 0 10px;
	}

	.arrows {
		display: flex;
		flex-direction: column;
		align-self: stretch;
		width: 24px;
		margin-left: auto;
		border-radius: inherit;
	}

	.xs {
		width: 20px;
	}

	.md {
		width: 30px;
	}

	.lg,
	.xl {
		width: 34px;
	}

	.arrows button {
		-webkit-appearance: none;
		appearance: none;
		-webkit-tap-highlight-color: transparent;
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: center;
		min-height: 0;
		padding: 0;
		border: 0;
		border-left: 1px solid var(--ui-border);
		background-color: transparent;
		color: var(--ui-text);
		cursor: pointer;
		touch-action: manipulation;
	}

	.arrows button:first-child {
		border-bottom: 1px solid var(--ui-border);
		border-top-right-radius: inherit;
	}

	.arrows button:last-child {
		border-bottom-right-radius: inherit;
	}

	/* A triangle, turned over for the second button */
	.arrows button::after {
		content: '';
		border: 5px solid transparent;
		border-top-width: 0;
		border-bottom-color: currentColor;
	}

	.arrows button:last-child::after {
		transform: rotate(180deg);
	}

	.arrows button:disabled {
		color: var(--ui-text-dimmed);
		cursor: default;
	}

	@media (hover: hover) {
		.step:not(:disabled):hover {
			background-color: var(--ui-gray-fill-hover);
		}

		.arrows button:not(:disabled):hover {
			background-color: var(--ui-surface);
		}
	}

	@media (pointer: coarse) and (max-width: 600px) {
		/* `Press` answers there. */
		.step:active {
			transform: none;
		}

		.sides {
			gap: 6px;
		}

		/* The frame itself stands between the buttons, as wide as it wants to be. */
		.middle {
			display: contents;
		}

		.sides .isCounted.isCounted {
			padding: 0;
			font-variant-numeric: tabular-nums;
			font-weight: 600;
		}
	}
</style>
