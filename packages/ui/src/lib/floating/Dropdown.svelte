<!--
	A button that opens a small panel, for filters for example. For things to do there is `Menu`.
	It closes with Escape, a click beside it, or when the focus goes elsewhere or the button scrolls away.
	Without a button it stands beside an element of the page, for as long as the app gives it one as `at`.
-->
<script lang="ts" module>
	import type {Snippet} from 'svelte';
	import type {HTMLButtonAttributes} from 'svelte/elements';
	import type {BoxProps} from '../style.js';

	/** What makes a button open it. */
	export interface DropdownControl extends Required<Pick<HTMLButtonAttributes, 'id' | 'aria-haspopup' | 'aria-expanded' | 'onclick'>> {
		'aria-controls'?: string;
	}

	interface WithButton {
		/** Button that opens it. Receives the attributes to set on the button. */
		control: Snippet<[DropdownControl]>;
		/** Content. */
		children?: Snippet;
		at?: undefined;
		title?: undefined;
		onclose?: undefined;
	}

	interface AtElement {
		control?: undefined;
		/** Content. */
		children?: Snippet;
		/** Element to open beside, instead of `control`. Closed if empty. */
		at: HTMLElement | null | undefined;
		/** Title. Required with `at`. */
		title: string;
		/** Called on close. Required with `at`, has to clear it. */
		onclose: () => void;
	}

	export type DropdownPlace = WithButton | AtElement;

	export type DropdownProps = Omit<BoxProps, 'role' | 'title' | 'onclose'> & DropdownPlace & {
		/** ARIA role. */
		role?: 'dialog' | 'menu';
	};
</script>

<script lang="ts">
	import {setContext} from 'svelte';
	import {inView} from '../in-view.js';
	import {dropClick} from '../press/drop-click.js';
	import {dropRepeats} from '../press/drop-repeats.js';
	import {styles, takeSpacing} from '../style.js';
	import {CLOSE_DROPDOWN} from './dropdown.js';
	import Floating from './Floating.svelte';

	let {control, at, title, onclose, role = 'dialog', onkeydown, onfocusout, class: className, style, children, ...props}: DropdownProps = $props();

	const uid = $props.id();
	const controlID = `${uid}-control`;
	const panelID = `${uid}-panel`;
	const titleID = `${uid}-title`;

	const {spacing, rest} = $derived(takeSpacing(props));

	let root = $state<HTMLElement>();
	/** With its own button */
	let isOpened = $state(false);
	const isOpen = $derived(control ? isOpened : Boolean(at));

	function hide() {
		if (!isOpen) return;

		isOpened = false;
		onclose?.();
	}

	/** Closes it for the user, whose focus goes back to the button. What was chosen comes first: it may need what the app still has beside `at`. */
	function close(action?: () => void) {
		dropRepeats();
		(at ?? document.getElementById(controlID))?.focus({preventScroll: true});

		try {
			action?.();
		} finally {
			hide();
		}
	}

	setContext(CLOSE_DROPDOWN, close);

	function keydown(event: KeyboardEvent) {
		if (!isOpen) return;

		if (event.key === 'Escape') {
			// Not the window around it as well
			event.preventDefault();
			event.stopPropagation();
			close();
		}

		// On from the button. The entries of a menu are no stops.
		if (event.key === 'Tab' && role === 'menu') close();
	}

	/** The panel itself, never a button in it: a barcode scanner ends with Enter and would press it. */
	function focus(panel: HTMLElement) {
		panel.focus({preventScroll: true});
	}

	const isInside = (target: EventTarget | null) => target instanceof Node && Boolean(root?.contains(target));

	const hideOutOfView = inView(isInView => {
		if (!isInView && isOpen) hide();
	});

	$effect(() => at ? hideOutOfView(at) : undefined);
</script>

<svelte:document
	onpointerdowncapture={({target}) => {
		if (!isOpen || isInside(target)) return;

		hide();
		// A page may be full of things that open one, the days of a month for example. A click beside it is only that.
		if (!control) dropClick();
	}}
/>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	{...rest}
	bind:this={root}
	class={['dropdown', {isBeside: !control}, className]}
	onfocusout={event => {
		// Without a target the focus left the page, not the panel.
		if (event.relatedTarget && event.relatedTarget !== at && !isInside(event.relatedTarget)) hide();
		onfocusout?.(event);
	}}
	onkeydown={event => {
		onkeydown?.(event);
		keydown(event);
	}}
	style={styles(spacing, style)}
	{@attach control && hideOutOfView}
>
	{@render control?.({
		id: controlID,
		'aria-haspopup': role,
		'aria-expanded': isOpen,
		'aria-controls': isOpen ? panelID : undefined,
		onclick: () => isOpened = !isOpened,
	})}

	{#if isOpen}
		<Floating id={panelID} aria-labelledby={control ? controlID : titleID} beside={at} class={role} {role} tabindex={-1} {@attach focus}>
			{#if title}<div id={titleID} class={['title', {inMenu: role === 'menu'}]}>{title}</div>{/if}
			{@render children?.()}
		</Floating>
	{/if}
</div>

<style>
	/* As wide as its button, also in a Stack */
	.dropdown {
		box-sizing: border-box;
		display: inline-block;
		width: fit-content;
	}

	/* Takes no room where it is written, no gap of a Stack either. */
	.isBeside {
		display: contents;
	}

	.title {
		padding-bottom: 8px;
		color: var(--ui-text-dimmed);
		white-space: pre-line;
	}

	/* In line with its entries */
	.title.inMenu {
		padding: 8px 12px;
	}

	.dropdown > :global(.dialog) {
		padding: var(--ui-space-md);
	}

	.dropdown > :global(.menu) {
		padding: 4px;
	}
</style>
