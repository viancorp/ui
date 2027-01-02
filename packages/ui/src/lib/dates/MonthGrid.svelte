<!--
	A month over the whole width, with room in each day for what the app has there: names of who is off, bookings. The items in it can be moved to another
	day, with a mouse, with a finger that was held on one, and with the keys. Six weeks always, so nothing moves from month to month or while it loads.
	Arrow keys go from day to day, Page up and down from month to month.
-->
<script lang="ts" module>
	import type {Snippet} from 'svelte';
	import type {BoxProps} from '../style.js';
	import type {MonthDayState} from './MonthDay.svelte';

	export type {MonthDayState};

	export interface MonthGridProps extends Omit<BoxProps, 'onchange' | 'onselect' | 'children'> {
		/** Any day of the month. */
		month: Date;
		/** Called with the first day of the new month. */
		onchange?: (month: Date) => void;
		/** Content of a day, `MonthGrid.Item` elements. */
		day?: Snippet<[date: Date]>;
		/** State of a day. */
		getState?: (date: Date) => MonthDayState | undefined;
		/** Called with the clicked day and its element. */
		onselect?: (date: Date, element: HTMLElement) => void;
		/** Plus icon on hover. Requires `onselect`. Not on phones. */
		adds?: boolean;
		/** Shows placeholders instead of items. */
		loading?: boolean;
		/** Number of items that fit in a day. */
		lines?: number;
		/** Takes the remaining height of the page, full-screen window or `Stack fits`. */
		fills?: boolean;
		/** Day marked as today. */
		today?: Date;
		/** Language of month and day names. */
		locale?: string;
		/** Called when an item is moved to another day. `false` or a rejected promise moves it back. */
		onmove?: (key: string, to: Date, from: Date) => unknown;
		/** Whether an item can be moved to a day. Text: allowed, with a warning. */
		checkMove?: (key: string, to: Date, from: Date) => boolean | string | readonly string[];
	}

	/** What stands for the items of a day while they load. Not every day has some. The same ones each time. */
	const SHAPES: readonly (readonly number[])[] = [[88], [], [70], [], [], [82, 64], [], [76], [], [92], []];
</script>

<script lang="ts">
	import {flushSync, onDestroy, onMount, tick, untrack} from 'svelte';
	import {pageLanguage} from '../language.js';
	import {needsColumn} from '../layout/place.js';
	import {createDrag} from '../press/drag.js';
	import {styles, takeSpacing} from '../style.js';
	import {getTexts} from '../texts.svelte.js';
	import {addDays, addMonths, dayNumber, monthNumber, monthWeeks, startOfMonth} from './calendar.js';
	import Carried from './Carried.svelte';
	import MonthDay from './MonthDay.svelte';
	import {MonthMoves, setMoves} from './month-moves.svelte.js';

	let {
		month = $bindable(), onchange, day, getState, onselect, adds = false, loading = false, lines = 2, fills = false, today = new Date(),
		locale = pageLanguage(), onmove, checkMove = () => true, class: className, style, ...props
	}: MonthGridProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	let root: HTMLElement;
	let traveller = $state<Carried>();

	const weeks = $derived(monthWeeks(month));

	const weekdayName = $derived(new Intl.DateTimeFormat(locale, {weekday: 'short'}));
	const weekdayFullName = $derived(new Intl.DateTimeFormat(locale, {weekday: 'long'}));
	const monthName = $derived(new Intl.DateTimeFormat(locale, {month: 'long', year: 'numeric'}));
	const fullName = $derived(new Intl.DateTimeFormat(locale, {dateStyle: 'full'}));

	onMount(() => {
		if (fills) needsColumn(root, '`MonthGrid fills`');
	});

	function setMonth(date: Date) {
		month = startOfMonth(date);
		onchange?.(month);
	}

	/* The day Tab leads to. It is always in the open month. */

	let chosenCursor = $state.raw<Date>();
	const cursor = $derived([chosenCursor, today, startOfMonth(month)].find(date => date && monthNumber(date) === monthNumber(month))!);

	const findDay = (date: Date) => root.querySelector<HTMLElement>(`[data-day="${dayNumber(date)}"]`);

	async function goTo(date: Date) {
		chosenCursor = date;
		if (monthNumber(date) !== monthNumber(month)) setMonth(date);

		await tick();
		findDay(date)?.querySelector('button')?.focus();
	}

	const steps: Record<string, (date: Date) => Date> = {
		ArrowLeft: date => addDays(date, -1),
		ArrowRight: date => addDays(date, 1),
		ArrowUp: date => addDays(date, -7),
		ArrowDown: date => addDays(date, 7),
		PageUp: date => addMonths(date, -1),
		PageDown: date => addMonths(date, 1),
	};

	/* Items on their way to another day */

	const moves = new MonthMoves({
		isEnabled: () => Boolean(onmove),
		getMonth: () => month,
		setMonth,
		isLoading: () => loading,
		check: (...move) => checkMove(...move),
		onmove: (...move) => onmove?.(...move),
		getRoot: () => root,
		getTraveller: () => traveller,
	});
	setMoves(moves);

	const dateOf = (element: Element | null | undefined) => {
		const number = root.contains(element ?? null) ? Number(element?.closest<HTMLElement>('[data-day]')?.dataset.day) : NaN;

		return weeks.flat().find(date => dayNumber(date) === number);
	};

	const drag = createDrag({
		find({target, clientY}, isFinger) {
			if (!onmove || !(target instanceof Element) || target.closest('[data-remove]')) return undefined;

			const inDay = [...target.closest('[data-day]')?.querySelectorAll<HTMLElement>('[data-key]') ?? []];
			const middle = (item: HTMLElement) => { const {top, height} = item.getBoundingClientRect(); return top + height / 2; };
			const item = isFinger
				? inDay.sort((a, b) => Math.abs(middle(a) - clientY) - Math.abs(middle(b) - clientY))[0]
				: target.closest<HTMLElement>('[data-key]');

			return item && moves.canLift(item.dataset.key!, dateOf(item)!) ? item : undefined;
		},
		onlift: item => flushSync(() => moves.lift(item.dataset.key!, dateOf(item)!)),
		onmove(point, under) {
			moves.over = dateOf(under);
			traveller?.follow(point);
		},
		ondrop: () => void moves.drop(),
		oncancel: () => void moves.cancel(),
	});

	const warnings = $derived(moves.over && moves.carried ? moves.answer(moves.over).warnings : []);

	// With the keys it stands on the day it is on, and that is in view.
	$effect(() => {
		const {over, carried} = moves;
		if (!over || !carried?.byKeys) return;

		void weeks;
		const element = findDay(over);
		element?.scrollIntoView({block: 'nearest'});
		const box = element?.getBoundingClientRect();
		if (box) traveller?.follow({x: box.left, y: box.top + box.height / 3, isFinger: false});
	});

	// Someone else took it away. Not at once: when another month is drawn all items go and come.
	$effect(() => {
		if (!moves.isGone(weeks.flat())) return;

		const timer = setTimeout(() => {
			drag.stop();
			void moves.cancel();
		}, 50);

		return () => clearTimeout(timer);
	});

	function carryWithKeys(event: KeyboardEvent) {
		const {key, repeat} = event;
		const step = steps[key];

		if (key === 'Tab') return void moves.cancel();

		event.preventDefault();
		event.stopPropagation();

		if (step) {
			const next = step(moves.over!);
			moves.over = next;
			if (monthNumber(next) !== monthNumber(month)) setMonth(next);
		} else if (key === 'Escape') {
			void moves.cancel();
		} else if ((key === 'Enter' || key === ' ') && !repeat) {
			const isBack = dayNumber(moves.over!) === dayNumber(moves.carried!.from);
			if (isBack || moves.answer(moves.over!).isPossible) void moves.drop();
		}
	}

	function keydown(event: KeyboardEvent) {
		if (moves.carried?.byKeys && !moves.isLeaving) return carryWithKeys(event);

		const from = dateOf(event.target as Element);
		const step = steps[event.key];
		if (!step || !from || !onselect || event.ctrlKey || event.metaKey || event.altKey) return;

		event.preventDefault();
		event.stopPropagation();
		void goTo(step(from));
	}

	/** For who can't see it: where it is, and what the day says. After that, where it ended. */
	let said = $state('');

	$effect(() => {
		const {carried, over} = moves;
		if (!carried) return;

		const isRefused = over && dayNumber(over) !== dayNumber(carried.from) && !moves.answer(over).isPossible;
		const text = [carried.label, over && fullName.format(over), ...warnings, isRefused && getTexts().notPossible].filter(Boolean).join(', ');
		untrack(() => said = text);
	});

	onDestroy(drag.stop);
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
	{...rest}
	bind:this={root}
	aria-busy={loading || undefined}
	aria-label={monthName.format(month)}
	class={['month', {fills, isCarrying: moves.carried && !moves.carried.byKeys}, className]}
	onfocusout={({relatedTarget}) => {
		if (moves.carried?.byKeys && relatedTarget && !root.contains(relatedTarget as Node)) void moves.cancel();
	}}
	onkeydown={keydown}
	role="grid"
	style={styles(`--lines:${lines}`, spacing, style)}
	tabindex="-1"
	{@attach drag.attach}
>
	<div class="names" role="row">
		{#each weeks[0] as date (date.getDay())}
			<span aria-label={weekdayFullName.format(date)} role="columnheader">{weekdayName.format(date)}</span>
		{/each}
	</div>

	{#each weeks as week, index (index)}
		<div class="week" role="row">
			{#each week as date, weekday (dayNumber(date))}
				{const isOutside = $derived(monthNumber(date) !== monthNumber(month))}

				<MonthDay
					{adds}
					{date}
					isCursor={dayNumber(date) === dayNumber(cursor)}
					isToday={dayNumber(date) === dayNumber(today)}
					{isOutside}
					label={fullName.format(date)}
					loading={loading ? isOutside ? [] : SHAPES[(index * 7 + weekday) % SHAPES.length] : undefined}
					look={getState?.(date)}
					onselect={onselect && (button => {
						chosenCursor = date;
						onselect(date, button);
					})}
				>
					{@render day?.(date)}
				</MonthDay>
			{/each}
		</div>
	{/each}

	{#if moves.carried}
		<Carried bind:this={traveller} ink={moves.carried.ink} label={moves.carried.label} {warnings}/>
	{/if}

	<div class="status" role="status">{said}</div>
</div>

<style>
	.month {
		--gap: 4px;
		--day-padding: 5px;
		--number: 20px;
		--number-size: 15px;
		--line: 23px;
		--line-gap: 3px;
		--day: calc(2 * var(--day-padding) + var(--number) + var(--lines) * (var(--line) + var(--line-gap)) - var(--line-gap));
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		outline: none;
		color: var(--ui-text);
		font-family: var(--ui-font);
		font-size: var(--ui-font-size-sm);
		font-variant-numeric: tabular-nums;
	}

	/* What there is to give is for the days. They are lower before the page has to scroll. */
	.fills {
		--line: 18px;
		flex: 1 1 var(--fill);
	}

	.names,
	.week {
		display: flex;
		gap: var(--gap);
	}

	/* All equally high, whatever is in them */
	.week {
		flex: 0 0 var(--day);
		min-height: 0;
	}

	.fills .week {
		flex-grow: 1;
	}

	.names > span {
		box-sizing: border-box;
		flex: 1 1 0;
		min-width: 0;
		padding: 0 7px;
		color: var(--ui-text-dimmed);
		line-height: 20px;
	}

	.isCarrying {
		cursor: grabbing;
	}

	/* The pointer belongs to what it carries. */
	.isCarrying .week {
		-webkit-user-select: none;
		user-select: none;
	}

	.status {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (pointer: coarse) and (max-width: 600px) {
		.month {
			--gap: 3px;
			--day-padding: 3px;
			--number: 16px;
			--number-size: 13px;
			--line: 17px;
			--line-gap: 2px;
			font-size: var(--ui-font-size-xs);
		}

		.names > span {
			padding: 0;
			text-align: center;
		}
	}
</style>
