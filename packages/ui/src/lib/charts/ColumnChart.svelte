<!--
	Columns side by side, the series of a column on top of one another. A series can be an area behind them, to compare with, or a line.
	The box with the numbers comes with the mouse, and with the arrows of the keyboard, where a screen reader reads it.
-->
<script lang="ts" module>
	import type {BoxProps, Color} from '../style.js';

	export interface ColumnChartPoint {
		/** Title in the tooltip. */
		label: string;
		/** Axis label. Omitted if there is no room. */
		tick?: string;
		/** Extra line in the tooltip. Shades the column. */
		note?: string;
	}

	export interface ColumnChartSeries {
		/** Name in the legend and the tooltip. */
		name: string;
		/** One value per point. `null`: no value. */
		values: readonly (number | null)[];
		/** `column` (default), `area` behind the columns, or `line`. */
		kind?: 'column' | 'area' | 'line';
		/** Colour. Default: `--ui-chart-1` and `--ui-chart-2`, areas `--ui-chart-before`. Required from the third column or line series. */
		color?: Color;
	}

	export interface ColumnChartProps extends Omit<BoxProps, 'onselect'> {
		/** Accessible name. */
		label: string;
		/** Points, from left to right. */
		points: readonly ColumnChartPoint[];
		/** Data series. Columns are stacked from the bottom. */
		series: readonly ColumnChartSeries[];
		/** Number format. */
		format?: (value: number) => string;
		/** Height in pixels, without the legend. */
		height?: number;
		/** Index of the highlighted point. */
		selected?: number;
		/** Called with the index of the selected point. */
		onselect?: (index: number) => void;
	}
</script>

<script lang="ts">
	import {pageLanguage} from '../language.js';
	import {styles, takeSpacing, tone} from '../style.js';
	import {getTexts} from '../texts.svelte.js';
	import ChartBox from './ChartBox.svelte';
	import {getBands, getColumnPath, getTicks, getVisibleTicks} from './scale.js';

	const AXIS = 24; // below the columns
	const TOP = 8; // half a line of text, for the highest number of the grid
	const CHARACTER = 7; // about, at 12 pixels
	const MAX_AREA = 84; // so that it does not spread far beyond the few columns of a wide chart

	let {
		label, points, series, format = value => value.toLocaleString(pageLanguage()), height = 260, selected, onselect,
		class: className, style, ...props
	}: ColumnChartProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	let width = $state(0);
	let active = $state<number>();

	const styled = $derived(paint(series));
	const columns = $derived(styled.filter(({kind = 'column'}) => kind === 'column'));
	const areas = $derived(styled.filter(({kind}) => kind === 'area'));
	const lines = $derived(styled.filter(({kind}) => kind === 'line'));

	const totals = $derived(points.map((_, index) => addUp(columns.map(({values}) => values[index]))));
	const heights = $derived([...totals, ...[...areas, ...lines].flatMap(({values}) => values)].filter(value => value !== null));
	const end = $derived(Math.max(...heights, 0) || 1);
	const ticks = $derived(getTicks(heights));

	const gutter = $derived(Math.max(...ticks.map(tick => format(tick).length)) * CHARACTER + 8);
	const {bands, columnWidth} = $derived(getBands(points.length, Math.max(0, width - gutter)));
	const visibleTicks = $derived(getVisibleTicks(points.map(({tick}, index) => ({
		center: tick ? getCenter(index) : -Infinity,
		width: (tick?.length ?? 0) * CHARACTER,
	}))));

	const bottom = $derived(height - AXIS);
	// Where the keyboard starts
	const current = $derived(Math.min(active ?? selected ?? points.length - 1, points.length - 1));

	/** Every series with its colour. Those without one take them in their order. */
	function paint(series: readonly ColumnChartSeries[]) {
		let next = 1;

		return series.map(one => {
			const own = one.kind === 'area' ? 'var(--ui-chart-before)' : `var(--ui-chart-${next++})`;

			return {...one, color: one.color ? tone(one.color, 'solid') : own};
		});
	}

	/** `null` if there is none at all */
	function addUp(values: readonly (number | null)[]): number | null {
		return values.reduce<number | null>((sum, value) => value === null ? sum : (sum ?? 0) + value, null);
	}

	function getY(value: number): number {
		return Math.round(bottom - value / end * (bottom - TOP));
	}

	function getCenter(index: number): number {
		return bands[index].left + bands[index].width / 2;
	}

	/** The left edge of something in the middle of a point, on a whole pixel: see getBands. */
	function getLeft(index: number, width: number): number {
		return Math.round(getCenter(index) - width / 2);
	}

	/** The parts of a column from the bottom up. The top one is round. */
	function getParts(index: number) {
		const parts = columns.filter(({values}) => values[index]);
		let sum = 0;

		return parts.map(({name, color, values}, part) => {
			const lower = getY(sum);
			sum += values[index]!;

			// Something is always there to see.
			const top = Math.min(getY(sum), lower - 1);
			const radius = part === parts.length - 1 ? Math.min(3, columnWidth / 5) : 0;

			return {name, color, path: getColumnPath(getLeft(index, columnWidth), top, columnWidth, lower - top, radius)};
		});
	}

	/** Through the middle of each point, with a gap where there is none. One alone is a dot. */
	function getLine(values: readonly (number | null)[]): string {
		return values.map((value, index) => {
			if (value === null) return '';
			const place = `${getCenter(index)} ${getY(value)}`;

			return values[index - 1] == null ? `M${place}h0` : `L${place}`;
		}).join('');
	}

	/** The rows of the box, as they lie on one another: the sum, the columns from the top down, the lines, the areas. */
	function getRows(index: number) {
		const write = (value: number | null) => value === null ? '–' : format(value);
		const total = {name: getTexts().total, value: write(totals[index]), color: undefined};

		return [
			...(columns.length > 1 ? [total] : []),
			...[...columns].reverse().concat(lines, areas).map(({name, color, values}) => ({name, color, value: write(values[index])})),
		];
	}

	function describe(index: number): string {
		const {label, note} = points[index];

		return [label, note, ...getRows(index).map(({name, value}) => `${name} ${value}`)].filter(Boolean).join(', ');
	}

	function point(event: PointerEvent & {currentTarget: HTMLElement}) {
		const x = event.clientX - event.currentTarget.getBoundingClientRect().left - gutter;
		const index = bands.findIndex(({left, width}) => x >= left && x < left + width);

		active = index < 0 ? undefined : index;
	}

	function choose() {
		if (!onselect || active === undefined) return;

		const index = active;
		// What it opens may be another set of points in the same chart.
		active = undefined;
		onselect(index);
	}

	/** After a click the arrows of the keyboard still belong to the page. */
	function leaveFocus(event: MouseEvent) {
		event.preventDefault();
	}

	function press(event: KeyboardEvent) {
		const targets: Record<string, number> = {
			ArrowLeft: current - (active === undefined ? 0 : 1),
			ArrowRight: current + (active === undefined ? 0 : 1),
			Home: 0,
			End: points.length - 1,
		};

		if (event.key in targets) active = Math.max(0, Math.min(targets[event.key], points.length - 1));
		else if (event.key === 'Enter') choose();
		else return;

		// Not also a key of the page, which may go to the next day with an arrow.
		event.preventDefault();
		event.stopPropagation();
	}
</script>

<div {...rest} class={['chart', className]} style={styles(spacing, style)}>
	{#if series.length > 1}
		<ul class="legend" aria-hidden="true">
			{#each styled as {name, color} (name)}
				<li><span class="key" style="background-color:{color}"></span>{name}</li>
			{/each}
		</ul>
	{/if}

	<div
		aria-label={label}
		aria-valuemax={points.length}
		aria-valuemin={1}
		aria-valuenow={current + 1}
		aria-valuetext={points.length ? describe(current) : undefined}
		bind:clientWidth={width}
		class={['plot', {selectable: onselect && active !== undefined}]}
		onblur={() => active = undefined}
		onclick={choose}
		onkeydown={press}
		onmousedown={leaveFocus}
		onpointerleave={() => active = undefined}
		onpointermove={point}
		role="slider"
		style="height:{height}px"
		tabindex="0"
	>
		<svg {width} {height} aria-hidden="true">
			{#each ticks as tick (tick)}
				<line class={['grid', {axis: tick === 0}]} x1={gutter} x2={width} y1={getY(tick) + .5} y2={getY(tick) + .5}/>
				<text class="number" x={gutter - 8} y={getY(tick) + 4}>{format(tick)}</text>
			{/each}

			<g transform="translate({gutter})">
				{#each points as {note, tick}, index (index)}
					{#if note || index === active}
						<rect class="shade" height={bottom - TOP} width={bands[index].width} x={bands[index].left} y={TOP}/>
					{/if}

					{#if tick && visibleTicks[index]}
						<text class={['tick', {strong: index === selected}]} x={getCenter(index)} y={height - 5}>{tick}</text>
					{/if}

					<g class={{faint: selected !== undefined && index !== selected && index !== active}}>
						{#each areas as {name, color, values} (name)}
							{const top = $derived(getY(values[index] ?? 0))}
							{const areaWidth = $derived(Math.min(bands[index].width, MAX_AREA))}

							<rect height={bottom - top} style="fill:{color}" width={areaWidth} x={getLeft(index, areaWidth)} y={top}/>
						{/each}

						{#each getParts(index) as {name, color, path} (name)}
							<path d={path} style="fill:{color}"/>
						{/each}
					</g>
				{/each}

				{#each lines as {name, color, values} (name)}
					{const value = $derived(active === undefined ? null : values[active])}

					<path class="line" d={getLine(values)} style="stroke:{color}"/>
					{#if active !== undefined && value != null}
						<circle cx={getCenter(active)} cy={getY(value)} r={4} style="fill:{color}"/>
					{/if}
				{/each}
			</g>
		</svg>

		{#if active !== undefined && points[active]}
			<ChartBox
				band={{left: gutter + bands[active].left, width: bands[active].width}}
				note={points[active].note}
				rows={getRows(active)}
				title={points[active].label}
				{width}
			/>
		{/if}
	</div>
</div>

<style>
	.chart {
		box-sizing: border-box;
		font-family: var(--ui-font);
		font-size: var(--ui-font-size-xs);
		line-height: 1.15;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		margin: 0 0 6px;
		padding: 0;
		color: var(--ui-text);
		list-style: none;
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.key {
		width: 10px;
		height: 10px;
		border-radius: var(--ui-radius-xs);
	}

	.plot {
		position: relative;
		border-radius: var(--ui-radius-sm);
	}

	.plot:focus {
		outline: none;
	}

	.plot:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: 2px;
	}

	.selectable {
		-webkit-tap-highlight-color: transparent;
		cursor: pointer;
	}

	/* Out of the flow: its width follows the plot, not the other way round. */
	svg {
		position: absolute;
		display: block;
		overflow: visible;
		font-size: inherit;
	}

	.grid {
		stroke: var(--ui-chart-grid);
	}

	.line {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 2px;
	}

	.axis {
		stroke: var(--ui-chart-axis);
	}

	text {
		fill: var(--ui-text-dimmed);
		font-variant-numeric: tabular-nums;
	}

	.number {
		text-anchor: end;
	}

	.tick {
		text-anchor: middle;
	}

	.strong {
		fill: var(--ui-text-strong);
		font-weight: 600;
	}

	.shade {
		fill: var(--ui-chart-shade);
	}

	.faint {
		opacity: .45;
	}
</style>
