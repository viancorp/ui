<!--
	One month, with buttons to the others. The month and the year in the title open twelve months or years to choose from.
	Arrow keys go from day to day, Page up and down from month to month.
	Sizes and colours from svelteui, MIT, Copyright (c) 2022 Kamell. See THIRD-PARTY.md.
-->
<script lang="ts" module>
	import type {BoxProps} from '../style.js';

	/** Which days there are to choose from */
	export interface CalendarLimits {
		/** First selectable day. */
		min?: Date | null;
		/** Last selectable day. */
		max?: Date | null;
		/** Highlights days. */
		marked?: (date: Date) => boolean;
		/** Underlines days. */
		underlined?: (date: Date) => boolean;
		/** Language of month and day names. */
		locale?: string;
	}

	export interface CalendarProps extends CalendarLimits, Omit<BoxProps, 'onchange' | 'children' | 'autofocus'> {
		/** Selected day. */
		value?: Date | null;
		/** Selected period: first and last day. */
		range?: [Date | null, Date | null];
		/** Selects a day or a month. A month is its first day. */
		unit?: 'day' | 'month';
		/** Called with the selected day. */
		onchange?: (date: Date) => void;
		/** Focuses the selected day. */
		autofocus?: boolean;
	}
</script>

<script lang="ts">
	import {tick} from 'svelte';
	import ActionIcon from '../buttons/ActionIcon.svelte';
	import Icon from '../icons/Icon.svelte';
	import {pageLanguage} from '../language.js';
	import Group from '../layout/Group.svelte';
	import {styles, takeSpacing} from '../style.js';
	import Title from '../text/Title.svelte';
	import {getTexts} from '../texts.svelte.js';
	import {addDays, addMonths, type CalendarView, dayNumber, pageTiles, startOfMonth, views} from './calendar.js';
	import type {CellState} from './CalendarCell.svelte';
	import DayGrid from './DayGrid.svelte';
	import TileGrid from './TileGrid.svelte';

	let {
		value = $bindable(), range = [null, null], unit = 'day', onchange, min, max, marked, underlined, locale = pageLanguage(), autofocus = false,
		class: className, style, ...props
	}: CalendarProps = $props();

	interface OpenView {
		view: CalendarView;
		/** The date it was opened with */
		start: Date;
		/** The date Tab leads to. It is always on screen. */
		cursor: Date;
	}

	const id = $props.id();
	let grid: HTMLDivElement;

	const {spacing, rest} = $derived(takeSpacing(props));

	/** The days, or the months if one is to be chosen, and on top of them what was opened. Only choosing there changes what is below. */
	// svelte-ignore state_referenced_locally
	let open = $state.raw<OpenView[]>([startView(unit === 'day' ? 'days' : 'months', value ?? range[0] ?? new Date())]);

	const {view, start, cursor} = $derived(open[open.length - 1]);
	const {number, add, columns, pageStart, pageMonths} = $derived(views[view]);

	const firstDay = $derived(pageStart(cursor, start));
	const nextFirstDay = $derived(addMonths(firstDay, pageMonths));
	const hasPrevious = $derived(isAllowed(addDays(firstDay, -1)));
	const hasNext = $derived(isAllowed(nextFirstDay));

	const [from, to] = $derived(range.map(date => date ? number(date) : null));
	/** A period has its own first and last day, not also the one clicked last. */
	const selected = $derived(value && !range[0] ? number(value) : null);

	const texts = $derived(getTexts());
	const arrows = $derived({
		days: [texts.previousMonth, texts.nextMonth],
		months: [texts.previousYear, texts.nextYear],
		years: [texts.previousYears, texts.nextYears],
	}[view]);

	const monthName = $derived(new Intl.DateTimeFormat(locale, {month: 'long'}));
	const yearName = $derived(new Intl.DateTimeFormat(locale, {year: 'numeric'}));
	const monthAndYear = $derived(new Intl.DateTimeFormat(locale, {month: 'long', year: 'numeric'}));

	function startView(view: CalendarView, date: Date): OpenView {
		const cursor = within(date);

		return {view, start: cursor, cursor};
	}

	function isAllowed(date: Date): boolean {
		return !(min && number(date) < number(min)) && !(max && number(date) > number(max));
	}

	function within(date: Date): Date {
		if (min && dayNumber(date) < dayNumber(min)) return min;
		if (max && dayNumber(date) > dayNumber(max)) return max;
		return date;
	}

	function getCell(date: Date): CellState {
		const cell = number(date);

		return {
			isCursor: cell === number(cursor),
			isSelected: cell === from || cell === to || cell === selected,
			isInRange: from !== null && to !== null && cell >= from && cell <= to,
			isFirst: cell === from,
			isLast: cell === to,
			isCurrent: view !== 'days' && cell === number(new Date()),
			disabled: !isAllowed(date),
			onclick: () => choose(date),
		};
	}

	function moveTo(date: Date) {
		open = [...open.slice(0, -1), {view, start, cursor: within(date)}];
	}

	function turnPage(pages: number) {
		moveTo(addMonths(cursor, pages * pageMonths));
	}

	async function focusCursor() {
		await tick();
		grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
	}

	function openView(view: CalendarView) {
		open = [...open, startView(view, cursor)];
		void focusCursor();
	}

	function goBack() {
		open = open.slice(0, 1);
		void focusCursor();
	}

	function choose(date: Date) {
		if (open.length === 1) {
			value = unit === 'day' ? date : startOfMonth(date);
			onchange?.(value);
			return;
		}

		// What was opened only leads to its days or months.
		open = open.slice(0, -1);
		moveTo(date);
		void focusCursor();
	}

	const steps: Record<string, () => void> = {
		ArrowLeft: () => moveTo(add(cursor, -1)),
		ArrowRight: () => moveTo(add(cursor, 1)),
		ArrowUp: () => moveTo(add(cursor, -columns)),
		ArrowDown: () => moveTo(add(cursor, columns)),
		PageUp: () => turnPage(-1),
		PageDown: () => turnPage(1),
	};

	function keydown(event: KeyboardEvent) {
		const step = steps[event.key];
		if (!step) return;

		event.preventDefault();
		event.stopPropagation();

		step();
		void focusCursor();
	}
</script>

<div {...rest} class={['calendar', className]} style={styles(spacing, style)}>
	<!-- The arrows are as wide as a day, and so in the middle of the first and the last column. -->
	<Group noWrap position="apart">
		<ActionIcon
			disabled={!hasPrevious}
			label={arrows[0]}
			onclick={() => turnPage(-1)}
			size="xl"
			style={styles('width:calc(100% / 7)', !hasPrevious && 'visibility:hidden')}
			variant="subtle"
		>
			<Icon name="chevronLeft"/>
		</ActionIcon>

		<Title order={4} aria-live="polite">
			{#if view === 'years'}
				{yearName.format(firstDay)} – {yearName.format(addDays(nextFirstDay, -1))}
			{:else}
				<!-- In parts, because not every language puts the month first. -->
				{#each (view === 'days' ? monthAndYear : yearName).formatToParts(cursor) as {type, value: text}, index (index)}
					{#if type === 'month'}
						<button type="button" aria-describedby="{id}-month" onclick={() => openView('months')}>{text}</button>
					{:else if type === 'year'}
						<button type="button" aria-describedby="{id}-year" onclick={() => openView('years')}>{text}</button>
					{:else}
						{text}
					{/if}
				{/each}
			{/if}
		</Title>

		<ActionIcon
			disabled={!hasNext}
			label={arrows[1]}
			onclick={() => turnPage(1)}
			size="xl"
			style={styles('width:calc(100% / 7)', !hasNext && 'visibility:hidden')}
			variant="subtle"
		>
			<Icon name="chevronRight"/>
		</ActionIcon>
	</Group>

	<span id="{id}-month" hidden>{texts.chooseMonth}</span>
	<span id="{id}-year" hidden>{texts.chooseYear}</span>

	<!-- The keys reach it from the buttons inside. -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div bind:this={grid} onkeydown={keydown}>
		{#if view === 'days'}
			<DayGrid {autofocus} cell={getCell} {locale} {marked} month={cursor} {underlined}/>
		{:else}
			{#key view}
				<TileGrid
					{autofocus}
					cell={getCell}
					dates={pageTiles(view, firstDay, start)}
					label={(view === 'months' ? monthAndYear : yearName).format}
					onback={open.length > 1 ? goBack : undefined}
					text={(view === 'months' ? monthName : yearName).format}
				/>
			{/key}
		{/if}
	</div>
</div>

<style>
	.calendar {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: var(--calendar-width, 322px);
		max-width: 100%;
		color: var(--ui-text);
		font-family: var(--ui-font);
		font-size: var(--ui-font-size-md);
	}

	/* In the title. They look like it, with 44px for fingers. */
	button {
		-webkit-appearance: none;
		appearance: none;
		-webkit-tap-highlight-color: transparent;
		min-width: 44px;
		height: 44px;
		margin: 0 -2px;
		padding: 0 3px;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background-color: transparent;
		color: inherit;
		cursor: pointer;
		font-family: inherit;
		font-size: inherit;
		line-height: inherit;
		text-transform: capitalize;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
	}

	@media (hover: hover) {
		button:hover {
			background-color: var(--ui-hover);
		}
	}

	button:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: 1px;
	}
</style>
