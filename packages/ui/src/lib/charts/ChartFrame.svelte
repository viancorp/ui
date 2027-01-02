<!-- A chart under its title, with a button that puts the numbers in its place, as a table of the same size. -->
<script lang="ts" module>
	import type {HTMLAttributes} from 'svelte/elements';
	import type {SpacingProps} from '../style.js';

	export interface ChartTable {
		/** Column titles. */
		columns: readonly string[];
		/** Cells as text. The first cell names the row. */
		rows: readonly (readonly string[])[];
		/** Total row. */
		footer?: readonly string[];
	}

	export interface ChartFrameProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, SpacingProps {
		/** Title. */
		title: string;
		/** Chart data for the table view. */
		table: ChartTable;
	}
</script>

<script lang="ts">
	import ActionIcon from '../buttons/ActionIcon.svelte';
	import Table from '../data/TableRoot.svelte';
	import Icon from '../icons/Icon.svelte';
	import {styles, takeSpacing} from '../style.js';
	import Title from '../text/Title.svelte';
	import {getTexts} from '../texts.svelte.js';

	let {title, table, class: className, style, children, ...props}: ChartFrameProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	const id = $props.id();

	let isTable = $state(false);
</script>

<section aria-labelledby={id} {...rest} class={['frame', className]} style={styles(spacing, style)}>
	<header>
		<Title {id} order={4} weight="semibold">{title}</Title>

		<ActionIcon label={isTable ? getTexts().showChart : getTexts().showTable} onclick={() => isTable = !isTable}>
			<Icon name={isTable ? 'chart' : 'table'} size={18}/>
		</ActionIcon>
	</header>

	<!-- The chart keeps its place below the table, so that nothing moves. -->
	<div class="content">
		<div class={{hidden: isTable}}>
			{@render children?.()}
		</div>

		{#if isTable}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (to scroll it with the keyboard) -->
			<div class="numbers" role="group" aria-labelledby={id} tabindex="0">
				<Table>
					<thead>
						<tr>
							{#each table.columns as column, index (index)}<th>{column}</th>{/each}
						</tr>
					</thead>

					<tbody>
						{#each table.rows as [name, ...cells], row (row)}
							<tr>
								<th scope="row">{name}</th>
								{#each cells as cell, index (index)}<td>{cell}</td>{/each}
							</tr>
						{/each}
					</tbody>

					{#if table.footer}
						<tfoot>
							<tr>
								{#each table.footer as cell, index (index)}<th>{cell}</th>{/each}
							</tr>
						</tfoot>
					{/if}
				</Table>
			</div>
		{/if}
	</div>
</section>

<style>
	.frame {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		min-width: 0;
		height: 100%; /* of a grid with others beside it */
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 10px;
	}

	.content {
		position: relative;
		flex: 1;
		min-height: 180px;
	}

	.hidden {
		visibility: hidden;
	}

	.numbers {
		--ui-table-header-top: 0px; /* it scrolls by itself, not below the page's TopBar */
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		overflow: auto;
	}

	.numbers:focus {
		outline: none;
	}

	.numbers:focus-visible {
		outline: 2px solid var(--ui-focus);
	}

	.numbers :global(td),
	.numbers :global(th) {
		padding: 6px 8px;
		font-size: var(--ui-font-size-sm);
		font-variant-numeric: tabular-nums;
		text-align: right;
		white-space: nowrap;
	}

	.numbers :global(th:first-child) {
		text-align: left;
	}

	/* Only the top row stays in view, and the sum. */
	.numbers :global(tbody th) {
		position: static;
		background-color: transparent;
		font-weight: 400;
	}

	.numbers :global(tfoot th) {
		top: auto;
		bottom: 0;
	}
</style>
