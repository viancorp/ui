import {writable} from 'svelte/store';

/** One button in the notification, to undo for example. It closes it too. */
export interface NotificationAction {
	/** Button text. */
	label: string;
	/** Called on click. Closes a notification of `notifications`. */
	onclick: () => void;
}

export interface NotificationOptions {
	/** Action button. */
	action?: NotificationAction;
	/** Milliseconds. `Infinity`: until closed. Default: 3000, errors 5000, with an action 6000, warnings `Infinity`. */
	duration?: number;
}

type Status = 'success' | 'warn' | 'error' | 'loading';

export interface NotificationItem {
	id: number;
	status: Status;
	/** Without one it has the text of its status. */
	message?: string;
	action?: NotificationAction;
}

const durations: Record<Status, number> = {success: 3000, warn: Infinity, error: 5000, loading: Infinity};

const items = writable<NotificationItem[]>([]);

let count = 0;

/** Shows it, in the place of the one with that id if there is one. */
function show(id: number, status: Status, message?: string, {action, duration}: NotificationOptions = {}): void {
	const item: NotificationItem = {id, status, message, action};

	items.update(all => all.some(other => other.id === id) ? all.map(other => other.id === id ? item : other) : [...all, item]);

	const time = duration ?? (action ? Math.max(6000, durations[status]) : durations[status]);
	if (time !== Infinity) setTimeout(() => close(id), time);
}

function close(id: number): void {
	items.update(all => all.filter(item => item.id !== id));
}

export function closeAllNotifications(): void {
	items.set([]);
}

/** An error that is not a text is for the console. People get the text of the app. */
function showError(id: number, messageOrReason: unknown, options?: NotificationOptions): void {
	const isMessage = typeof messageOrReason === 'string' && messageOrReason !== '';

	if (messageOrReason && !isMessage) console.error(messageOrReason);

	show(id, 'error', isMessage ? messageOrReason : undefined, options);
}

export const notifications = {
	subscribe: items.subscribe,

	success: (message: string, options?: NotificationOptions): void => show(++count, 'success', message, options),

	warn: (message: string, options?: NotificationOptions): void => show(++count, 'warn', message, options),

	/** With a message, or with the reason a promise failed: that goes to the console, and the notification has `texts.error`. */
	error: (messageOrReason?: unknown, options?: NotificationOptions): void => showError(++count, messageOrReason, options),

	/**
	 * Stays until one of the three is called, with a message or with `texts.loading`. The first two take the same as the calls above:
	 * `save().then(() => success('Saved')).catch(error)`. `close` if there is nothing to say.
	 */
	loading: (message?: string) => {
		const id = ++count;
		show(id, 'loading', message);

		return {
			success: (message: string, options?: NotificationOptions): void => show(id, 'success', message, options),
			error: (messageOrReason?: unknown, options?: NotificationOptions): void => showError(id, messageOrReason, options),
			close: (): void => close(id),
		};
	},

	close,
	closeAll: closeAllNotifications,
};
