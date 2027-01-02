<script lang="ts">
	import {
		Badge, Box, Button, Card, Center, CenterTitle, Container, Divider, Grid, Group, Legend, List, MonthGrid, Paper, SimpleGrid, Space, Stack, Swatch, Switch, Text, TextInput,
	} from '../lib/index.js';
	import Example from './Example.svelte';
	import Section from './Section.svelte';

	let isOff = $state(true);
</script>

{#snippet cell(text: string)}
	<Button color="gray" fullSize>{text}</Button>
{/snippet}

<Section title="Layout">
	<Text>AppFrame, TopBar, Scrollable fills, Stack fits: <a href="/places?page=list" style="color: var(--ui-accent-ink)">an app of its own</a></Text>

	<Example name="Group left, center, right, apart, grow">
		{#each ['left', 'center', 'right', 'apart'] as const as position (position)}
			<Group {position}><Button color="gray">{position}</Button><Button color="gray">{position}</Button></Group>
		{/each}
		<Group grow><Button color="gray">grow</Button><Button color="gray">grow</Button></Group>
	</Example>

	<Example name="Group spacing, rowSpacing">
		<Group maxWidth={220} rowSpacing={20} spacing={8}>{#each ['12', '24', '36', '48'] as text (text)}<Button color="gray" width={100}>{text}</Button>{/each}</Group>
	</Example>

	<Example name="Grid">
		<Grid>
			<Grid.Col span={4}>{@render cell('4')}</Grid.Col>
			<Grid.Col span={8}>{@render cell('8')}</Grid.Col>
			<Grid.Col>{@render cell('all 12')}</Grid.Col>
		</Grid>
		<Grid cols={5} m={0} spacing="xs">
			{#each [1, 2, 2] as span, index (index)}<Grid.Col {span}>{@render cell(`${span} of 5`)}</Grid.Col>{/each}
		</Grid>
	</Example>

	<Example name="Grid: a column of a fixed width, the other takes the rest">
		<Grid>
			<Grid.Col span="auto">{@render cell('auto')}</Grid.Col>
			<Grid.Col width={120}>{@render cell('120')}</Grid.Col>
		</Grid>
	</Example>

	<Example name="Grid align: a button level with a field, in a column as wide as it is">
		<Grid align="flex-end">
			<Grid.Col span="auto"><TextInput label="Album"/></Grid.Col>
			<Grid.Col width="max-content"><Button>Save</Button></Grid.Col>
		</Grid>
	</Example>

	<Example name="SimpleGrid">
		<SimpleGrid cols={3} spacing="xs">{#each ['1', '2', '3', '4'] as text (text)}{@render cell(text)}{/each}</SimpleGrid>
	</Example>

	<Example name="SimpleGrid atLeast: as many columns as fit">
		<SimpleGrid atLeast={200} spacing="xs">{#each ['1', '2', '3', '4', '5', '6'] as text (text)}{@render cell(text)}{/each}</SimpleGrid>
	</Example>

	<Example name="Card, with border, with a section to the edges, Paper">
		<Card>Card</Card>
		<Card p="xs" withBorder>Card withBorder</Card>
		<Card><Card.Section><div style="height: 40px; background-color: var(--ui-accent-fill)"></div></Card.Section><Text mt="md">Card.Section above</Text></Card>
		<Paper withBorder>Paper</Paper>
	</Example>

	<Example name="Card.Title: as high with a Badge and without">
		<Switch bind:checked={isOff} label="Day off"/>

		<Card>
			<Card.Title>Overtime {#snippet end()}{#if isOff}<Badge>Day off</Badge>{/if}{/snippet}</Card.Title>
			<Text mt="sm">What comes below it stays where it is</Text>
		</Card>
	</Example>

	<Example name="Legend, Swatch">
		<Legend>
			<Legend.Item label="Approved"><MonthGrid.Item label="Ada"/></Legend.Item>
			<Legend.Item label="Paid"><Swatch color="green"/></Legend.Item>
			<Legend.Item label="Asked"><Swatch color="var(--ui-yellow-tint)"/></Legend.Item>
			<Legend.Item label="Nobody yet"><Swatch color="blue" outline/></Legend.Item>
			<Legend.Item label="Closed"><Swatch hatched/></Legend.Item>
			<Legend.Item label="Closed, paid"><Swatch color="green" hatched/></Legend.Item>
		</Legend>

		<Legend spacing="xs">
			<Legend.Item label="Paid"><Swatch color="green"/></Legend.Item>
			<Legend.Item label="Closed"><Swatch hatched/></Legend.Item>
		</Legend>
	</Example>

	<Example name="width, minWidth, maxWidth: of any box">
		<Group spacing="xs"><Button color="gray" minWidth={120}>OK</Button><Button color="gray" minWidth={120}>Cancel</Button><Box p="xs" style="border: 1px dashed gray" width={150}>Box of 150</Box></Group>
		<Text maxWidth={200}>A text that is no wider than 200 pixels</Text>
		<List p="xs" style="border: 1px dashed gray" width={200}><List.Item>List of 200</List.Item></List>
	</Example>

	<Example name="Center, Container, Box, Divider, Space, CenterTitle">
		<Center><Box p="xs" style="border: 1px dashed gray">Box in a Center</Box></Center>
		<Container size={300} style="border: 1px dashed gray">Container of 300</Container>
		<Stack spacing={0}>
			<Text>Divider</Text><Divider/><Text>Divider dark</Text><Divider color="dark" my="xl"/><Text>Space</Text><Space height="xl"/><Text>below</Text>
		</Stack>
		<CenterTitle mt="xl">Nothing to show</CenterTitle>
	</Example>
</Section>
