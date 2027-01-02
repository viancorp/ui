<script lang="ts">
	import {ActionIcon, Badge, BottomMenu, DateSwitch, Group, ListCard, SkeletonCards, Stack, Switch, Text, Title} from '../lib/index.js';
	import Example from './Example.svelte';
	import PlusIcon from './PlusIcon.svelte';
	import Section from './Section.svelte';

	const pages = [{value: 'albums', label: 'Albums'}, {value: 'artists', label: 'Artists'}, {value: 'settings', label: 'Settings'}];
	const albums = [{title: 'Blue Train', years: '1957 - 1958', labels: ['Blue Note', 'Coltrane']}, {title: 'Kind of Blue', years: '1959', labels: ['Columbia']}];

	const rows = [
		{code: '101', title: 'So What', color: 'rgb(221 34 34 / .67)'},
		{code: '7', title: 'Freddie Freeloader', note: 'With Wynton Kelly in place of Bill Evans, the only one of the five', color: 'rgb(34 221 34 / .67)', edge: 'var(--ui-orange-4)'},
		{code: '1003', title: 'Blue in Green'},
	];

	let last = $state('nothing yet');
	let menuPage = $state('albums');
	let day = $state(new Date(2027, 1, 28));
	let isLoading = $state(false);
	let areRowsLoading = $state(false);
</script>

<!-- What these do on a phone, `Press` and the larger sizes for example, is only to be seen on one, or with the browser imitating it. -->
<Section title="Phone">
	<Text>Last: {last}</Text>

	<Example name="ListCard, with actions, in a colour, disabled">
		{#each albums as {title, years, labels} (title)}
			<ListCard onclick={() => last = `opened ${title}`}>
				<Stack spacing="xs">
					<Title order={4} weight="bold">{title}</Title>
					<Text>{years}</Text>
					<Group spacing={8}>{#each labels as label (label)}<Badge radius="xs" size="lg">{label}</Badge>{/each}</Group>
				</Stack>

				{#snippet actions()}
					<ActionIcon label="Copy {title}" onclick={() => last = `copied ${title}`} size="lg"><PlusIcon/></ActionIcon>
					<ActionIcon label="Remove {title}" onclick={() => last = `removed ${title}`} size="lg"><PlusIcon/></ActionIcon>
				{/snippet}
			</ListCard>
		{/each}

		<ListCard onclick={() => last = 'opened the green one'} p="xs" style="background-color: var(--ui-green-tint)">In a colour</ListCard>
		<ListCard disabled onclick={() => last = 'must not happen'}>Disabled</ListCard>
	</Example>

	<Example name="ListCard, a low row with a start">
		<Stack spacing={4}>
			{#each rows as {code, title, note, color, edge} (code)}
				<ListCard
					onclick={() => last = `opened ${title}`}
					onhold={() => last = `held ${title}`}
					style="{color ? `--ui-card-color: ${color};` : ''} {edge ? `--ui-card-edge: ${edge}` : ''}"
				>
					{#snippet start()}<button onclick={() => last = `code ${code}`} style="border: 0; background: none; color: inherit; font: inherit"><Text weight="bold">{code}</Text></button>{/snippet}

					<Text>{title}</Text>
					{#if note}<Text color="dimmed" size="sm">{note}</Text>{/if}

					{#snippet actions()}
						<ActionIcon label="Copy {title}" onclick={() => last = `copied ${title}`} size="lg"><PlusIcon/></ActionIcon>
						<ActionIcon label="Remove {title}" onclick={() => last = `removed ${title}`} size="lg"><PlusIcon/></ActionIcon>
					{/snippet}
				</ListCard>
			{/each}

			<ListCard onclick={() => last = 'opened Milestones'} startOpens>
				{#snippet start()}<Text weight="bold">1004</Text>{/snippet}
				<Text>Milestones</Text>
				{#snippet actions()}<ActionIcon label="Copy Milestones" onclick={() => last = 'copied Milestones'} size="lg"><PlusIcon/></ActionIcon>{/snippet}
			</ListCard>

			<Switch bind:checked={areRowsLoading} label="Loading rows"/>
			{#if areRowsLoading}<SkeletonCards actions={2} cards={3} low/>{/if}
		</Stack>
	</Example>

	<Example name="ListCard, outline, highlighted, loading, a long word">
		<Stack spacing="xs">
			{#each [{title: 'Outline', outline: 'orange'}, {title: 'Highlighted', highlighted: true}, {title: 'Both', outline: 'red', highlighted: true}, {title: 'Loading', loading: true}] as {title, ...look} (title)}
				<ListCard {...look} onclick={() => last = `opened ${title}`} style="--ui-card-color: teal">
					{#snippet start()}<Text color="strong" weight="bold">12</Text>{/snippet}
					<Text>{title}</Text>
					{#snippet actions()}<ActionIcon label="Copy {title}" onclick={() => last = `copied ${title}`} size="lg"><PlusIcon/></ActionIcon>{/snippet}
				</ListCard>
			{/each}

			<ListCard onclick={() => last = 'opened the long word'} outline="red">
				<Text>Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch-Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch</Text>
			</ListCard>
		</Stack>
	</Example>

	<Example name="SkeletonCards">
		<Switch bind:checked={isLoading} label="Loading cards"/>

		{#if isLoading}
			<SkeletonCards actions={2} cards={3}/>
		{/if}
	</Example>

	<Example name="DateSwitch">
		<DateSwitch bind:value={day} max={new Date(2027, 2, 2)}/>
	</Example>

	<Example name="BottomMenu">
		<div style="--ui-bottom-bar: 59px; border: 1px dashed gray">
			<BottomMenu
				aria-label="Main"
				items={pages}
				onselect={page => {
					last = `menu ${page}`;
					menuPage = page;
				}}
				value={menuPage}
			>
				{#snippet icon()}<PlusIcon/>{/snippet}
			</BottomMenu>
		</div>
	</Example>
</Section>
