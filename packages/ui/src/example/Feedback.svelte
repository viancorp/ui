<script lang="ts">
	import {Alert, Badge, Button, Group, Loader, Overlay, Progress, Skeleton, SkeletonTable, Stack, Text, Tooltip} from '../lib/index.js';
	import Example from './Example.svelte';
	import PlusIcon from './PlusIcon.svelte';
	import Section from './Section.svelte';

	const colors = ['green', 'yellow', 'red', 'accent', 'orange', 'gray'];

	let counted = $state(45);
</script>

<Section title="Feedback">
	<Example name="Alert">
		<Stack spacing="xs">
			<Alert>Something went wrong</Alert>
			<Alert color="blue">For your information</Alert>
			<Alert color="blue" variant="filled">For your information</Alert>
			<Alert title="With a title">And the details</Alert>
			<Alert color="green">{#snippet icon()}<PlusIcon/>{/snippet}With an icon</Alert>
			<Alert align="center" color="blue">Choose a season</Alert>
			<Alert color="green">Paid {#snippet end()}<Button color="green" compact variant="light">Undo</Button>{/snippet}</Alert>
		</Stack>
	</Example>

	<Example name="Badge">
		<Group spacing="xs">
			{#each colors as color (color)}
				<Badge {color}>New</Badge>
				<Badge {color} variant="filled">New</Badge>
			{/each}
			{#each ['xs', 'sm', 'md', 'lg', 'xl'] as const as size (size)}
				<Badge radius="sm" {size} variant="filled">{size}</Badge>
			{/each}
		</Group>
	</Example>

	<Example name="Badge outline, not in capitals">
		<Group spacing="xs">
			{#each colors as color (color)}<Badge {color} variant="outline">New</Badge>{/each}
			{#each ['light', 'filled', 'outline'] as const as variant (variant)}<Badge radius="sm" size="lg" uppercase={false} {variant}>101 Levo</Badge>{/each}
		</Group>
	</Example>

	<Example name="Loader">
		<Group>
			{#each ['xs', 'sm', 'md', 'lg', 'xl'] as const as size (size)}
				<Loader {size}/>
			{/each}
			<Loader color="gray"/>
		</Group>
	</Example>

	<Example name="Progress">
		<Stack spacing="xs">
			<Progress color={counted === 100 ? 'green' : 'accent'} label="{counted} of 100" value={counted}/>
			<Progress label="0 of 0" value={0 / 0}/>
			<Progress color="yellow" label="3 of 4" value={75}/>
			<Button compact onclick={() => counted = Math.min(counted + 10, 100)}>Count</Button>
		</Stack>
	</Example>

	<Example name="Skeleton: over content, content shown, SkeletonTable">
		<Skeleton><Button fullSize>Covered</Button></Skeleton>
		<Skeleton visible={false}><Button fullSize>Not covered</Button></Skeleton>
		<SkeletonTable rows={2}/>
		<Skeleton radius="md" ratio="3 / 2" width={120}/>
	</Example>

	<Example name="Tooltip: a text, open, more than a text, disabled">
		<Group>
			<Tooltip label="By Ada"><Button color="gray">Under the mouse</Button></Tooltip>
			<Tooltip label="On the right" open position="right"><Button color="gray">Open</Button></Tooltip>
			<Tooltip label={details} position="bottom"><Button color="gray">Two lines</Button></Tooltip>
			<Tooltip disabled label="Never"><Button color="gray">Disabled</Button></Tooltip>
			<Tooltip allowPointerEvents label={link} position="right"><Button color="gray">With a link</Button></Tooltip>
		</Group>
	</Example>

	<Example name="Overlay">
		<div style="position: relative">
			<Alert color="blue">Can't be used at the moment</Alert>
			<Overlay color="lightgray" opacity={.3} zIndex={5}/>
		</div>
	</Example>
</Section>

{#snippet link()}<a href="#by-ada">All by Ada</a>{/snippet}

{#snippet details()}
	<Text size="sm" style="color: inherit">17 December</Text>
	<Text size="sm" style="color: inherit; font-weight: 700">By Ada</Text>
{/snippet}
