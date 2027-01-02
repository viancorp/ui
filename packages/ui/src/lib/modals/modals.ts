import {type Component, getContext} from 'svelte';
import {get, writable} from 'svelte/store';
import type {Choice} from '../fields/choice.js';
import type {NumberLimits} from '../fields/number.js';
import {warnAboutSecondCopy} from '../single-copy.js';
import type {Color, Size} from '../style.js';
import AlertModal from './AlertModal.svelte';
import {enter} from './back-button.js';
import ConfirmModal from './ConfirmModal.svelte';
import PromptModal from './PromptModal.svelte';
import SelectModal from './SelectModal.svelte';

warnAboutSecondCopy();

/** `auto` is as wide as the content, `full` the whole screen, a number pixels. */
export type ModalSize = Size | 'full' | 'auto' | number;

export interface ModalOptions {
	/** Accessible name. Not visible. */
	title?: string;
	/** Width: size or pixels. `auto`: width of the content. `full`: full screen. Ignored on phones except `full`. */
	size?: ModalSize;
	/** Vertically centred. Not on phones. */
	centered?: boolean;
	/** Close button. `above`: in its own row. */
	withCloseButton?: boolean | 'above';
}

/** `message` only tells something (`modals.alert`). `question` waits for an answer (the other dialogs, calendars). `window` is one of the app's own. */
export type ModalKind = 'message' | 'question' | 'window';

/** What every window gets besides its own props: `interface Props extends WindowProps<string> {...}` */
export interface WindowProps<Answer = undefined> {
	/** Closes the window. Without an answer it counts as cancelled. */
	close: (answer?: Answer) => void;
	modalID: string;
}

export interface Modal<Answer> {
	close: (answer?: Answer) => void;
	/** Resolves when the window is closed. `undefined` if that was without an answer. */
	onClose: Promise<Answer | undefined>;
}

type AnswerOf<Props> = 'close' extends keyof Props
	? NonNullable<Props['close']> extends (answer?: infer Answer) => void ? Exclude<Answer, undefined> : never
	: never;

type OwnProps<Props> = Omit<Props, keyof WindowProps>;

/** The props may be left out if the window needs none. */
type OpenArguments<Props, Options> = {} extends OwnProps<Props>
	? [props?: OwnProps<Props>, options?: Options]
	: [props: OwnProps<Props>, options?: Options];

export interface AlertOptions {
	/** Text below the title. */
	message?: string;
	/** Colour of title and button. Default: green. */
	color?: Color;
	/** Button text. */
	okText?: string;
}

export interface ConfirmOptions {
	/** Text below the title. */
	message?: string;
	/** Red button. */
	danger?: boolean;
	/** Text of the confirm button. */
	yesText?: string;
	/** Text of the cancel button. */
	noText?: string;
	/** Closes the question on abort. */
	signal?: AbortSignal;
}

interface QuestionOptions {
	/** Text below the title. */
	message?: string;
	/** Label of the field. Accessible name on phones. */
	label?: string;
	/** Text of the confirm button. */
	confirmText?: string;
	/** Text of the cancel button. */
	cancelText?: string;
}

export interface PromptOptions extends QuestionOptions {
	/** Initial value. */
	initialValue?: string | number | null;
	/** Accepts barcode scanner input. See `onScan`. */
	isCode?: boolean;
}

export interface NumberPromptOptions extends PromptOptions, NumberLimits {
	/** Allows an empty value, returned as `null`. */
	nullable?: boolean;
}

export interface SelectOptions<Value> extends QuestionOptions {
	/** Initial value. Default: the first item. */
	initialValue?: Value | null;
}

export interface OpenModal {
	id: string;
	kind: ModalKind;
	component: Component<any, any, any>;
	props: Record<string, unknown>;
	options: ModalOptions;
	resolve: (answer: any) => void;
	mayClose?: () => boolean | Promise<boolean>;
	fill?: (text: string) => void;
}

/** Context key: the id of the window a component is in */
export const WINDOW_ID = Symbol();

const stack = writable<OpenModal[]>([]);

let count = 0;
/** The window that is asking whether it may close */
let asking: string | undefined;

function find(id: string | undefined): OpenModal | undefined {
	return get(stack).find(modal => modal.id === id);
}

export function isOpen(id: string): boolean {
	return !!find(id);
}

export function getTopModal(): OpenModal | undefined {
	const modals = get(stack);

	return modals[modals.length - 1];
}

function openWindow<Answer>(
	kind: ModalKind,
	component: Component<any, any, any>,
	props: object = {},
	options: ModalOptions = {},
): Modal<Answer> {
	const id = `ui-modal-${++count}`;
	const closeThis = (answer?: Answer) => close(id, answer);

	const onClose = new Promise<Answer | undefined>(resolve => {
		stack.update(modals => [...modals, {
			id,
			kind,
			component,
			props: {...props, modalID: id, close: closeThis},
			options: {withCloseButton: true, ...options},
			resolve,
		}]);
	});

	enter(get(stack).length);

	return {close: closeThis, onClose};
}

function open<Props extends Record<string, any>>(
	component: Component<Props, any, any>,
	...[props, options]: OpenArguments<Props, ModalOptions>
): Modal<AnswerOf<Props>> {
	if (import.meta.env?.DEV && !options?.title) {
		console.warn('modals: a window without `title` has no name for screen readers', component);
	}

	return openWindow('window', component, props, options);
}

/** `modals.open` for the library's own windows that ask for something. */
export function openQuestion<Props extends Record<string, any>>(
	component: Component<Props, any, any>,
	...[props, options]: OpenArguments<Props, ModalOptions>
): Modal<AnswerOf<Props>> {
	return openWindow('question', component, props, options);
}

function full<Props extends Record<string, any>>(
	component: Component<Props, any, any>,
	...[props, options]: OpenArguments<Props, Omit<ModalOptions, 'size'>>
): Modal<AnswerOf<Props>> {
	return open(component, ...[props, {...options, size: 'full'}] as unknown as OpenArguments<Props, ModalOptions>);
}

/** A field tells its value when the cursor leaves it. Without this it would be lost with the window. */
function leaveField(id: string): void {
	const field = document.activeElement;

	if (field instanceof HTMLElement && document.getElementById(id)?.contains(field)) field.blur();
}

/** Closes a window from code. It does not ask. If it was just asking, for the user, the question goes too. */
function close(id: string, answer?: unknown): void {
	if (!find(id)) return;

	if (asking === id) {
		asking = undefined;
		closeAbove(id);
	}

	leaveField(id);

	// Leaving a field can have closed it.
	const modal = find(id);
	if (!modal) return;

	stack.update(modals => modals.filter(other => other !== modal));
	modal.resolve(answer);
}

function closeAbove(id: string): void {
	const ids = get(stack).map(modal => modal.id);

	for (const above of ids.slice(ids.indexOf(id) + 1).reverse()) close(above);
}

/** Closes all windows, the one on top first, without asking. */
export function closeAllModals(): void {
	for (const {id} of [...get(stack)].reverse()) close(id);
}

/** Closes a window for the user: cross, Escape, Back or a click beside it. */
export async function dismiss(id: string): Promise<void> {
	leaveField(id);

	const mayClose = find(id)?.mayClose;

	if (mayClose) {
		if (asking) return;

		asking = id;

		try {
			if (!await mayClose()) return;
		} finally {
			if (asking === id) asking = undefined;
		}
	}

	close(id);
}

/** For the Back button. Says if there was anything to close. */
export function dismissDownTo(depth: number): boolean {
	const above = get(stack).slice(depth).reverse();

	for (const modal of above) {
		void dismiss(modal.id);

		if (find(modal.id)) {
			// It asks first. Until then it needs its place in the history back.
			enter(get(stack).length);
			break;
		}
	}

	return above.length > 0;
}

function getOwnWindow(caller: string): OpenModal {
	const modal = find(getContext(WINDOW_ID));
	if (!modal) throw new Error(`${caller} only works in a component that is in a window`);

	return modal;
}

/**
 * Asks before the user closes this window. A component in the window calls it while it starts, like `onDestroy`:
 * `modals.beforeClose(() => !changed || modals.confirm('Leave without saving?'))`
 */
function beforeClose(mayClose: () => boolean | Promise<boolean>): void {
	getOwnWindow('modals.beforeClose()').mayClose = mayClose;
}

/** What `autoFillPrompt` does with this window. */
export function onFill(fill: (text: string) => void): void {
	getOwnWindow('onFill()').fill = fill;
}

/** For a window whose contents are gone: nobody is left to ask before it closes, or to take a code. */
export function forgetContents(modal: OpenModal): void {
	modal.mayClose = undefined;
	modal.fill = undefined;
}

const dialog: ModalOptions = {withCloseButton: false, centered: true, size: 'sm'};

/** Tells something. */
async function alert(title: string, options: AlertOptions = {}): Promise<void> {
	await openWindow('message', AlertModal, {title, ...options}, {...dialog, title}).onClose;
}

/** Asks yes or no. Closing it is a no. */
async function confirm(title: string, {signal, ...options}: ConfirmOptions = {}): Promise<boolean> {
	const question = openWindow<boolean>('question', ConfirmModal, {title, ...options}, {...dialog, title});
	signal?.addEventListener('abort', () => question.close());

	return await question.onClose ?? false;
}

/** Asks for a text, or with `isNumber` for a number: then it does not close with anything else. `undefined` if cancelled. */
function prompt(title: string, options: NumberPromptOptions & {isNumber: true, nullable?: false}): Promise<number | undefined>;
function prompt(title: string, options: NumberPromptOptions & {isNumber: true}): Promise<number | null | undefined>;
function prompt(title: string, options?: PromptOptions & {isNumber?: false}): Promise<string | undefined>;
function prompt(title: string, options: NumberPromptOptions & {isNumber?: boolean} = {}): Promise<string | number | null | undefined> {
	return openWindow<string | number | null>('question', PromptModal, {title, ...options}, {...dialog, title}).onClose;
}

/** Asks for one of several. `undefined` if cancelled. */
function select<const Value extends string | number>(
	title: string,
	items: readonly Choice<Value>[],
	options: SelectOptions<Value> = {},
): Promise<Value | undefined> {
	return openWindow<Value>('question', SelectModal, {title, items, ...options}, {...dialog, title}).onClose;
}

/** Answers the prompt on top, for a barcode read by the camera for example. */
function autoFillPrompt(text: string): void {
	getTopModal()?.fill?.(text);
}

export const modals = {
	subscribe: stack.subscribe,
	any: () => get(stack).length > 0,
	count: () => get(stack).length,
	open,
	full,
	close,
	closeAll: closeAllModals,
	beforeClose,
	alert,
	confirm,
	prompt,
	select,
	autoFillPrompt,
};
