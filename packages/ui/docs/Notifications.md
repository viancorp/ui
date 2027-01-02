# Notifications

Renders notifications sent with `notifications`.

## Example

```svelte
<script lang="ts">
	import {Notifications} from '@viancorp/ui';
</script>

<!-- src/routes/+layout.svelte -->
<Notifications/>
```

## Props

<!-- props: NotificationsProps -->

| Snippet | Type | Description |
| --- | --- | --- |
| `children` | [`Snippet`](https://svelte.dev/docs/svelte/snippet) | Persistent notification at the bottom centre. |

<!-- end -->

## notifications

```ts
import {notifications} from '@viancorp/ui';

notifications.success('Saved');
notifications.success('Removed', {action: {label: 'Undo', onclick: undo}, duration: 8000});
notifications.warn('Last copy');

const {success, error} = notifications.loading('Saving');
save().then(() => success('Saved')).catch(error);
```

| Function | Description |
| --- | --- |
| `success(message, options)` | Success message |
| `warn(message, options)` | Warning |
| `error(messageOrReason, options)` | Error message. Other values than strings are logged to the console |
| `loading(message)` | Message with spinner. Returns `success`, `error` and `close` to replace or close it |
| `closeAll()` | Closes all notifications |

### NotificationOptions

<!-- type: NotificationOptions -->

| Property | Type | Description |
| --- | --- | --- |
| `action` | [`NotificationAction`](#notificationaction) | Action button. |
| `duration` | `number` | Milliseconds. `Infinity`: until closed. Default: 3000, errors 5000, with an action 6000, warnings `Infinity`. |

<!-- end -->

### NotificationAction

<!-- type: NotificationAction -->

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Button text. |
| `onclick` | `() => void` | **required** | Called on click. Closes a notification of `notifications`. |

<!-- end -->

## Persistent notification

```svelte
<Notifications>
	{#if isOffline}<Notification action={{label: 'Retry', onclick: load}} color="red" title="Offline"/>{/if}
</Notifications>
```

## Notes

- Use once, in the root layout.
- Browser only: do not send notifications during server-side rendering.

---

[All components](../README.md#components)
