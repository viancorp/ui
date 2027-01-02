<!-- What TypeScript must work out for components with values of their own kind. What it must refuse is in types.ts. -->
<script lang="ts">
	import {
		ActionIcon, Alert, Autocomplete, Badge, Box, Button, Card, ChipGroup, DatePicker, Dropdown, EditableText, Facts, Figure, Grid, Group, Image, inView, Legend, ListCard, Loader, Menu,
		NativeSelect, NumberInput, OrderedList, RadioGroup, SegmentedControl, SimpleGrid, Skeleton, Swatch, Table, Text, TextInput, Title,
	} from '../src/lib/index.js';

	type Status = 'free' | 'busy';

	let status = $state<Status>('free');
	let day = $state(new Date());
	let amount = $state(1);
	let name = $state('');
	let maybe = $state<number | null>(null);
	let isInView = $state(false);
</script>

<NativeSelect bind:value={status} items={['free', 'busy']} onchange={next => status = next}/>
<SegmentedControl items={[{value: 'free', label: 'Free'}, {value: 'busy', label: 'Busy'}]} onchange={next => status = next} value={status}/>
<SegmentedControl bind:value={status} items={['free', 'busy']}/>
<RadioGroup items={[{value: 1, label: 'One'}, 2]} onchange={next => amount = next} value={amount}/>
<ChipGroup items={['free', 'busy']} onchange={next => status = next[0]} value={[status]}/>

<TextInput onchange={next => name = next} value={name}/>

<Autocomplete bind:value={name} items={['a'] as const} onselect={next => name = next.trim()}/>

<NumberInput onchange={next => amount = next}/>
<NumberInput nullable onchange={next => maybe = next}/>
<DatePicker onchange={next => day = next} value={day}/>

<EditableText isNumber onchange={next => amount = next}/>
<EditableText isNumber nullable onchange={next => maybe = next}/>
<EditableText items={['a']} onchange={next => next.trim()}/>

<Menu>
	{#snippet control(attributes)}<Button {...attributes}>Open</Button>{/snippet}
	<Menu.Item onclick={event => event.currentTarget.blur()}>One</Menu.Item>
</Menu>
<Dropdown>{#snippet control(attributes)}<ActionIcon {...attributes} label="Open"/>{/snippet}</Dropdown>

<table><tbody><tr {@attach inView(next => isInView = next)}></tr></tbody></table>

<OrderedList getKey={({id}) => id} getLabel={({name}) => name} items={[{id: 1, name: 'a'}]} onmove={(from, to) => amount = to - from}>
	{#snippet children({name})}{name.trim()}{/snippet}
</OrderedList>

<Box maxWidth="50%" minWidth={100} width={200}/>
<Table minWidth={700} titleAlign="middle"/>
<Legend spacing="xs"/>
<Group rowSpacing={12} spacing="xs"/>
<ListCard highlighted loading outline="orange"/>
<Loader mt="md" size={24}/>
<TextInput maxWidth={300} width="100%"/>
<Text color="strong" digits lineHeight={1.5} noWrap>1</Text>
<Title color="strong" noWrap>1</Title>
<Button color="red" variant="text">One</Button>
<Badge uppercase={false} variant="outline">One</Badge>
<Alert align="center">{#snippet end()}<Button compact>One</Button>{/snippet}</Alert>
<SimpleGrid atLeast={300}/>
<Grid align="flex-end"><Grid.Col width="max-content"/></Grid>
<Image alt="Larger" onclick={event => event.currentTarget.blur()} radius="sm" ratio={1.5}/>
<Skeleton radius="md" ratio="3 / 2"/>
<Card><Card.Title order={3}>One{#snippet end()}<Badge>Two</Badge>{/snippet}</Card.Title></Card>
<Legend mt="xs"><Legend.Item label="Closed"><Swatch color="red" hatched outline/></Legend.Item></Legend>
<Figure align="right" color="red" label="To pay" note="1" oneLine size={26} value={amount}/>
<Facts><Facts.Item label="Name">{name}</Facts.Item></Facts>

{maybe} {isInView}
