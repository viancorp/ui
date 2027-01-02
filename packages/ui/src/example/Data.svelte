<script lang="ts">
	import {
		Accordion, ActionIcon, Badge, Button, Card, Checkbox, Code, DatePicker, EditableText, Facts, Figure, Group, Image, List, NativeSelect, NumberInput, OrderedList, PageSelector, RowOrder, RowPlace,
		RowSort, RowText, Scrollable, SkeletonRows, Stack, Switch, Table, Text, TextInput, Timeline, Title,
	} from '../lib/index.js';
	import Example from './Example.svelte';
	import PlusIcon from './PlusIcon.svelte';
	import Section from './Section.svelte';

	const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"><rect width="80" height="40" fill="teal"/></svg>')}`;

	let page = $state(0);
	let note = $state('Click to change');
	let remark = $state('Double click to change');
	let order = $state(3);
	let isLoading = $state(true);
	let size = $state('M');
	let chosen = $state('Grace');
	let isLarge = $state(false);
	let songs = $state(['Blue Train', 'Naima', 'So What', 'Take Five']);

	function moveSong(from: number, to: number) {
		const others = songs.filter((_, index) => index !== from);

		songs = [...others.slice(0, to), songs[from], ...others.slice(to)];
	}

	const orders = [
		{name: 'Ada Lovelace', bike: 'Tarmac', toPay: 1050, color: undefined},
		{name: 'Grace Hopper', bike: 'Levo', toPay: 0, color: 'var(--ui-green-tint)'},
		{name: 'Edith Clarke, who has a name that does not fit on one line of a narrow table', bike: 'Como', toPay: 55, color: undefined},
	];

	let bikes = $state<{code: string, model: string, size: string, price: number | null, note: string}[]>([
		{code: '101', model: 'Levo', size: 'M', price: 78, note: ''},
		{code: '102', model: 'Tarmac with a name that takes more than one line', size: 'L', price: 1210.5, note: 'Scratch on the frame, seen in August'},
		{code: '103', model: 'Como', size: 'M', price: null, note: ''},
	]);

	const euros = new Intl.NumberFormat('en', {style: 'currency', currency: 'EUR'});

	/** As a server that says no to "Tero" */
	async function saveModel(bike: typeof bikes[number], model: string) {
		await new Promise(resolve => setTimeout(resolve, 300));
		if (model !== 'Tero') bike.model = model;
	}

	let counts = $state<{code: string, size: string, count: number | null}[]>([
		{code: 'A10', size: 'M', count: 4}, {code: 'A2', size: 'S', count: null}, {code: 'B1', size: 'L', count: 0}, {code: 'A1', size: 'M', count: 12},
	]);
	let countedSize = $state('');

	const countSort = new RowSort({
		getRows: () => counts.filter(({size}) => !countedSize || size === countedSize),
		getKey: ({code}) => code,
		columns: {
			code: ({code}) => code,
			size: ({size}) => ['S', 'M', 'L'].indexOf(size),
			count: {by: ({count}) => count, empty: 'least'},
		},
	});

	const songOrder = new RowOrder({getKeys: () => songs, onmove: moveSong});
</script>

<Section title="Data">
	<Example name="Table and EditableText">
		<Table>
			<thead>
				<tr><th>Text</th><th>Number</th><th>One of these</th><th>Disabled</th><th></th></tr>
			</thead>
			<tbody>
				{#each ['Ada', 'Grace', 'Edith'] as name (name)}
					<tr>
						<td><EditableText onchange={next => note = next} value={note}>{note}</EditableText></td>
						<td><EditableText isNumber onchange={next => order = next} value={order}><Code>{order}</Code></EditableText></td>
						<td><EditableText items={['S', 'M', 'L']} onchange={next => size = next} value={size}>{size}</EditableText></td>
						<td><EditableText disabled onchange={() => undefined}>{name}</EditableText></td>
						<td><Group noWrap position="right"><ActionIcon label="Add"><PlusIcon/></ActionIcon></Group></td>
					</tr>
				{/each}
			</tbody>
		</Table>
	</Example>

	<Example name="Table: numbers, rows that open, colours of rows and cells">
		<Table>
			<thead>
				<tr><th>Customer</th><th>Bike</th><th data-number>To pay</th><th></th></tr>
			</thead>
			<tbody>
				{#each orders as {name, bike, toPay, color} (name)}
					<tr data-opens style:background-color={color}>
						<td>{name}</td>
						<td>{bike}</td>
						<td data-number style:background-color={toPay ? 'var(--ui-orange-8)' : undefined}>{toPay} €</td>
						<td><Group noWrap position="right"><ActionIcon label="Open {name}"><PlusIcon/></ActionIcon></Group></td>
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr><th colspan={2}>Total</th><th data-number>1105 €</th><th></th></tr>
			</tfoot>
		</Table>
	</Example>

	<Example name="Table: titles in the middle">
		<Table titleAlign="middle">
			<thead><tr><th>Who</th><th>Role</th><th><Button ml="auto">New</Button></th></tr></thead>
			<tbody><tr><td>Ada</td><td>Admin</td><td></td></tr></tbody>
		</Table>
	</Example>

	<Example name="Table: sorted by its titles">
		<Scrollable height={230} sideways>
			<Table columns={[{atLeast: 100}, 200, 160, 120]}>
				<thead>
					<tr>
						<Table.Title bind:value={countSort.value} column="code">Code</Table.Title>
						<Table.Title bind:value={countSort.value} column="size" label="Size">
							{#snippet end()}<NativeSelect aria-label="Size shown" bind:value={countedSize} items={[{value: '', label: 'All sizes'}, 'S', 'M', 'L']}/>{/snippet}
						</Table.Title>
						<Table.Title bind:value={countSort.value} column="count" data-number>Counted</Table.Title>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each countSort.rows as row (row.code)}
						<tr><td>{row.code}</td><td>{row.size}</td><td data-number>{row.count ?? '–'}</td><td><Button compact ml="auto" onclick={() => row.count = (row.count ?? 0) + 1} variant="subtle">Count</Button></td></tr>
					{/each}
				</tbody>
			</Table>
		</Scrollable>
	</Example>

	<Example name="Table: strong, faded and chosen rows">
		<Table columns={['auto', 120, 120]}>
			<thead><tr><th>Who</th><th>Role</th><th data-number>Hours</th></tr></thead>
			<tbody>
				{#each [['Ada', 'Admin', '12'], ['Grace', 'Shop', '8,5'], ['Edith', 'Shop', '4'], ['Joan', 'Hidden', '0']] as [name, role, hours] (name)}
					<tr data-chosen={name === chosen} data-faded={name === 'Joan'} data-opens onclick={() => chosen = name}>
						<td data-strong><Button variant="text">{name}</Button></td><td>{role}</td><td data-number>{hours}</td>
					</tr>
				{/each}
				<tr data-strong><td>Together</td><td></td><td data-number>24,5</td></tr>
			</tbody>
		</Table>
	</Example>

	<Example name="Table: fields in its rows">
		<div style="overflow-x: auto">
			<Table columns={[70, 'auto', 80, 110, 160, 44]} style="width: 700px">
				<thead><tr><th>Code</th><th>Model</th><th>Size</th><th data-number>Price</th><th>Note</th><th></th></tr></thead>
				<tbody>
					{#each bikes as bike (bike.code)}
						<tr data-fields>
							<td><RowText aria-label="Code" disabled onchange={() => undefined} value={bike.code}/></td>
							<td><RowText aria-label="Model" onchange={model => saveModel(bike, model)} value={bike.model}/></td>
							<td><NativeSelect aria-label="Size" bind:value={bike.size} items={['S', 'M', 'L']}/></td>
							<td data-number>
								<NumberInput aria-label="Price" bind:value={bike.price} buttons="none" format={euros.format} min={0} nullable placeholder="None" precision={2}/>
							</td>
							<td><RowText aria-label="Note" onchange={note => { bike.note = note; }} oneLine value={bike.note}/></td>
							<td><ActionIcon label="Open"><PlusIcon/></ActionIcon></td>
						</tr>
					{/each}
				</tbody>
			</Table>
		</div>
	</Example>

	<Example name="A row that is no table, with fields, some of them lit">
		<div style="overflow-x: auto; padding: 0 6px">
			{#each bikes as bike, index (bike.code)}
				<div aria-label="Bike {bike.code}" data-fields role="group" style="display: grid; min-width: 600px; grid-template-columns: 1fr 200px 110px 80px; gap: 12px; align-items: center; min-height: 46px">
					<RowText aria-label="Model of {bike.code}" isCode onchange={model => { bike.model = model; }} value={bike.model}/>

					<div data-field="group" style={index ? '' : '--ui-row-field-rest: var(--ui-yellow-4); color: var(--ui-dark-8)'}>
						<DatePicker aria-label="Back" value={new Date(2026, 11, 17)}/>
						<NativeSelect aria-label="Hour" items={['10:00', '18:30']} value="18:30"/>
					</div>

					<NativeSelect aria-label="Size of {bike.code}" bind:value={bike.size} items={['S', 'M', 'L']}/>
					<button data-field style="border: 0; background: var(--ui-green-tint); color: inherit; font: inherit; text-align: left">Paid</button>
				</div>
			{/each}
		</div>

		<div aria-label="All bikes" data-fields="shown" role="group" style="width: 200px">
			<NativeSelect aria-label="Size of all" items={['S', 'M', 'L']} value="M"/>
		</div>
	</Example>

	<Example name="Table: wider than its place">
		<Scrollable height={170} sideways style="max-width: 420px">
			<Table minWidth={760}>
				<thead>
					<tr><th data-stays="tick"><Checkbox aria-label="All"/></th><th data-stays>Code</th>{#each ['Brand', 'Model', 'Size', 'Season', 'Color', 'Count'] as title (title)}<th>{title}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each ['A-1001', 'A-1002', 'A-1003', 'A-1004', 'A-1005', 'A-1006'] as code, index (code)}
						<tr style:background-color={index === 1 ? 'rgb(255 0 0 / .2)' : undefined}>
							<td data-stays="tick"><Checkbox aria-label={code}/></td><td data-stays>{code}</td>
							{#each ['Northwind', 'Shell jacket', 'M', 'W26', 'Midnight blue', index] as text, column (column)}<td>{text}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</Table>
		</Scrollable>
	</Example>

	<Example name="Table: loading">
		<Switch bind:checked={isLoading} label="Loading"/>

		<Table columns={['40%', 'auto', 60, 'auto']}>
			<thead><tr><th>Bike</th><th>Size</th><th>In</th><th data-number>Price</th></tr></thead>
			<tbody>
				{#if isLoading}
					<SkeletonRows columns={['text', 'text', 'box', 'number']} rows={5}/>
				{:else}
					{#each ['Levo', 'Tero'] as bike (bike)}
						<tr><td>{bike}</td><td>M</td><td><Checkbox aria-label="In" checked/></td><td data-number>1.200,00</td></tr>
					{/each}
				{/if}
			</tbody>
		</Table>
	</Example>

	<Example name="Table: nothing in it">
		<Table>
			<thead>
				<tr><th>Customer</th><th>Bike</th></tr>
			</thead>
			<tbody>
				<tr><td colspan={2} data-empty>No orders</td></tr>
			</tbody>
		</Table>
	</Example>

	<Example name="EditableText on double click">
		<EditableText on="dblclick" onchange={next => remark = next} value={remark}>{remark}</EditableText>
	</Example>

	<Example name="PageSelector">
		<PageSelector bind:page totalPages={5}/>
		<PageSelector bind:page label="Page" totalPages={5}/>
	</Example>

	<Example name="OrderedList">
		<OrderedList getKey={song => song} getLabel={song => song} items={songs} onmove={moveSong}>
			{#snippet children(song)}<Text>{song}</Text>{/snippet}
		</OrderedList>
	</Example>

	<Example name="RowPlace">
		<Table>
			<thead>
				<tr><th>Song</th><th>Place</th></tr>
			</thead>
			<tbody>
				{#each songs as song (song)}
					<tr data-moved={songOrder.isMoved(song)}>
						<td>{song}</td>
						<td><RowPlace key={song} label={song} low order={songOrder}/></td>
					</tr>
				{/each}
			</tbody>
		</Table>
	</Example>

	<Example name="Accordion">
		<Accordion variant="filled">
			{#snippet control()}Filled{/snippet}
			Content
		</Accordion>
		<Accordion open>
			{#snippet control()}<Title order={4} weight="bold">Open from the start</Title>{/snippet}
			Content
		</Accordion>
		<Accordion>
			{#snippet control()}<Title order={4} weight="bold">Closed</Title>{/snippet}
			Content
		</Accordion>
	</Example>

	<Example name="List">
		<List>
			{#each songs as song, index (song)}
				<List.Item onclick={() => note = song}>
					{#snippet start()}<Code>{index + 1}</Code>{/snippet}
					{song}
					{#snippet end()}<Badge color="green">New</Badge>{/snippet}
				</List.Item>
			{/each}
			<List.Item>Opens nothing</List.Item>
		</List>
	</Example>

	<Example name="List, loading"><List loading={3}/></Example>

	<Example name="Table: dense, with fields">
		<Table columns={['auto', 'auto', 'auto']} dense>
			<thead><tr><th>Day</th><th>Ada</th><th>Grace</th></tr></thead>
			<tbody>
				{#each [1, 2, 3] as day (day)}
					<tr data-fields>
						<td>{day}</td>
						{#each ['Ada', 'Grace'] as name (name)}
							<td style:background-color={day === 2 ? 'var(--ui-green-tint)' : undefined}><NumberInput aria-label="{name}, {day}" buttons="none" nullable precision={2} value={day}/></td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</Table>
	</Example>

	<Example name="Figure: beside a field, on one line, in a card">
		<Group align="flex-end">
			<Figure label="From" size="lg" value="17/12"/>
			<Figure label="To" size="lg"/>
			<TextInput label="Why" width={160}/>
			<Figure align="right" label="Estimate" ml="auto" value="1.210,50 €"/>
		</Group>

		<Card>
			<Stack spacing="xs">
				<Figure label="Paid" oneLine value="91,11 €"/>
				<Figure label="To pay" oneLine size={26} value="1.210,50 €"/>
			</Stack>
		</Card>

		<Group><Figure label="Songs" note="1.100" size={30} value="1.284"/><Figure color="red" label="Returned" note="12" size={30} value={0}/><Figure label="To pay" oneLine value="78 €"/></Group>
	</Example>

	<Example name="Facts">
		<Card>
			<Facts>
				<Facts.Item label="Customer">Ada Lovelace</Facts.Item>
				<Facts.Item label="Email">ada.lovelace.of.the.analytical.engine@example.com</Facts.Item>
				<Facts.Item label="State"><Badge color="green">Signed</Badge></Facts.Item>
				<Facts.Item label="Telephone"></Facts.Item>
				<Facts.Item label="What the warehouse is worth at the end of the season">1.210,50 €</Facts.Item>
			</Facts>
		</Card>
	</Example>

	<Example name="Timeline">
		<Timeline>
			{#each ['Brakes', 'Chain'] as title (title)}
				<Timeline.Item {title}>
					<Text color="dimmed" mb={5} size="sm">Ada</Text>
					<Text size="xs">Yesterday</Text>
				</Timeline.Item>
			{/each}
		</Timeline>
	</Example>

	<Example name="Scrollable">
		<Scrollable height="80px">
			{#each {length: 10}, line (line)}<div>Line {line + 1}</div>{/each}
		</Scrollable>
	</Example>

	<Example name="Image">
		<Group><Image src={picture} width={80}/><Image src={picture} radius="md" width="30vw"/></Group>
		<Image alt="Larger" onclick={() => isLarge = !isLarge} radius="md" ratio="3 / 2" src={picture} width={isLarge ? 240 : 120}/>
	</Example>
</Section>
