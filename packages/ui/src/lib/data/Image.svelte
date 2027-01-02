<script lang="ts" module>
	import type {HTMLImgAttributes} from 'svelte/elements';
	import type {Length, SpacingProps} from '../style.js';

	export interface ImageProps extends Omit<HTMLImgAttributes, 'width' | 'height' | 'onclick'>, SpacingProps {
		/** Image URL. */
		src?: HTMLImgAttributes['src'];
		/** Alternative text. */
		alt?: HTMLImgAttributes['alt'];
		/** Width. */
		width?: Length;
		/** Height. */
		height?: Length;
		/** Aspect ratio, e.g. `3 / 2`. Crops the image. */
		ratio?: number | string;
		/** Corner radius. */
		radius?: Length;
		/** Called on click. Renders the image as a button. */
		onclick?: HTMLImgAttributes['onclick'];
	}
</script>

<script lang="ts">
	import {length, styles, takeSpacing} from '../style.js';

	let {alt = '', width = '100%', height = 'auto', ratio, radius = 0, onclick, class: className, style, ...props}: ImageProps = $props();

	const {spacing, rest} = $derived(takeSpacing(props));

	/** As the browser does with a button */
	function keydown(event: KeyboardEvent & {currentTarget: HTMLElement}) {
		if (event.key !== 'Enter' && event.key !== ' ') return;

		event.preventDefault();
		if (!event.repeat) event.currentTarget.click();
	}
</script>

<img
	{...onclick && {role: 'button', tabindex: 0, onkeydown: keydown}}
	{...rest}
	{alt}
	class={['image', {opens: onclick}, className]}
	{onclick}
	style={styles(`width:${length(width)}`, `height:${length(height)}`, ratio !== undefined && `aspect-ratio:${ratio}`, `border-radius:${length(radius, 'radius')}`, spacing, style)}
/>

<style>
	.image {
		box-sizing: border-box;
		display: block;
		object-fit: cover;
	}

	.opens {
		-webkit-tap-highlight-color: transparent;
		cursor: pointer;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
	}

	.opens:focus-visible {
		outline: 2px solid var(--ui-focus);
		outline-offset: 2px;
	}

	.opens:active {
		transform: translateY(1px);
	}

	/* `Press` answers there. */
	@media (pointer: coarse) and (max-width: 600px) {
		.opens:active {
			transform: none;
		}
	}
</style>
