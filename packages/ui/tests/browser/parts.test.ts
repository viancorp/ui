import type {Locator, Page} from '@playwright/test';
import {expect, test} from './page.js';

const example = (page: Page, name: string | RegExp) => page.getByRole('group', {name, exact: true});
const box = async (target: Locator) => (await target.boundingBox())!;
const middle = async (target: Locator) => { const {y, height} = await box(target); return y + height / 2; };
const style = (target: Locator, property: string) => target.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

test('a `text` Button looks like the text it stands in', async ({page, open}) => {
	await open('/');
	const line = example(page, /^Button text/).locator('div.text:has(button)').first();
	const button = line.getByRole('button', {name: '17 to 24 December'});

	for (const property of ['font-family', 'font-size', 'font-weight', 'line-height', 'color']) expect(await style(button, property)).toBe(await style(line, property));
	expect(await style(button, 'background-color')).toBe('rgba(0, 0, 0, 0)');
	// The line is no higher with it.
	expect((await box(line)).height).toBe(16);

	await button.hover();
	expect(await style(button, 'text-decoration-line')).toBe('underline');
	await button.click();
	await expect(page.getByText('Exported: the day')).toBeVisible();
});

test('an icon has the size of its button, if it has none of its own', async ({page, open}) => {
	await open('/');
	const icons = example(page, /^Icons of 1em/).locator('svg');
	const sizes = () => icons.evaluateAll(all => all.map(icon => icon.getBoundingClientRect().height));
	expect(await sizes()).toEqual([14, 18, 20, 22, 24, 12, 16, 18, 18, 24]);

	const own = example(page, /^ActionIcon variants/).locator('svg').first();
	expect((await box(own)).width).toBe(24);

	// What an app says for all of its icons counts more.
	await page.addStyleTag({content: 'svg {font-size: 1.5rem}'});
	expect(new Set(await sizes())).toEqual(new Set([24]));
});

test('what is disabled has a ground only where it has one otherwise', async ({page, open}) => {
	await open('/');
	const buttons = example(page, /^Disabled:/).getByRole('button');
	const grounds = await buttons.evaluateAll(all => all.map(button => getComputedStyle(button).backgroundColor !== 'rgba(0, 0, 0, 0)'));

	expect(grounds).toEqual([true, true, false, false, false, false, true, true, false]);
});

test('a Badge is as large with an edge as with a ground', async ({page, open}) => {
	await open('/');
	const [light, filled, outline] = await example(page, /^Badge outline/).getByText('101 Levo').locator('..').evaluateAll(all => all.map(badge => {
		const {width, height} = badge.getBoundingClientRect();
		return [width, height, getComputedStyle(badge).textTransform];
	}));

	expect(filled).toEqual(light);
	expect(outline).toEqual(light);
	expect(light[2]).toBe('none');
});

test('an Alert is no higher with a button at its end', async ({page, open}) => {
	await open('/');
	const alerts = example(page, 'Alert').getByRole('alert');
	const button = alerts.getByRole('button', {name: 'Undo'});

	expect((await box(alerts.first())).height).toBe(44);
	expect((await box(alerts.last())).height).toBe(44);
	expect(await middle(button)).toBe(await middle(alerts.last()));
	expect(await style(alerts.filter({hasText: 'Choose a season'}).locator('.content'), 'text-align')).toBe('center');
});

test('the rows of a Table: strong, faded, chosen', async ({page, open}) => {
	await open('/');
	const row = (name: string) => example(page, /^Table: strong/).getByRole('row', {name});
	const ground = (name: string) => style(row(name), 'background-color');
	const colour = (name: string, cell: number) => style(row(name).getByRole('cell').nth(cell), 'color');

	expect(await colour('Ada', 0)).toBe('rgb(255, 255, 255)');
	expect(await colour('Together', 2)).toBe('rgb(255, 255, 255)');
	expect(await colour('Joan', 0)).toBe(await colour('Joan', 1));
	expect(await colour('Joan', 1)).not.toBe(await colour('Ada', 1));

	expect(await ground('Ada')).toBe('rgba(0, 0, 0, 0)');
	const chosen = await ground('Grace');
	expect(chosen).not.toBe('rgba(0, 0, 0, 0)');

	await row('Ada').click();
	expect(await ground('Ada')).toBe(chosen);
	expect(await ground('Grace')).toBe('rgba(0, 0, 0, 0)');
});

test('SimpleGrid atLeast: as many columns as fit, and never wider than its place', async ({page, open}) => {
	await open('/');
	const cells = example(page, /^SimpleGrid atLeast/).getByRole('button');
	const columns = async () => new Set(await cells.evaluateAll(all => all.map(cell => cell.getBoundingClientRect().x))).size;
	expect(await columns()).toBe(4);

	await cells.first().evaluate(cell => cell.parentElement!.style.width = '180px');
	expect(await columns()).toBe(1);
	expect((await box(cells.first())).width).toBe(180);
});

test('a button level with a field, in a column as wide as it is', async ({page, open}) => {
	await open('/');
	const grid = example(page, /^Grid align/);
	const button = await box(grid.getByRole('button'));
	const frame = await box(grid.locator('.frame'));

	expect(button.y).toBe(frame.y);
	expect(button.x - frame.x - frame.width).toBeCloseTo(16, 1);
});

test('the title of a card is as high without a Badge', async ({page, open}) => {
	await open('/');
	const card = example(page, /^Card.Title/);
	const below = card.getByText('What comes below it');
	const place = async () => (await box(below)).y - (await box(card)).y;
	const before = await place();

	await card.getByRole('switch').click();
	await expect(card.getByText('Day off')).toHaveCount(1);
	expect(await place()).toBe(before);
});

test('a Figure stands in line with the field beside it, and several with each other', async ({page, open}) => {
	await open('/');
	const figures = example(page, /^Figure:/);
	expect(await middle(figures.getByText('17/12'))).toBe(await middle(figures.locator('.frame')));
	expect(await middle(figures.getByText('From'))).toBe(await middle(figures.getByText('Why')));

	const end = async (text: string) => { const {x, width} = await box(figures.locator('.oneLine').getByText(text)); return x + width; };
	expect(await end('91,11 €')).toBe(await end('1.210,50 €'));
});

test('the values of Facts stand below one another, and a Badge makes no line higher', async ({page, open}) => {
	await open('/');
	const values = example(page, 'Facts').getByRole('definition');
	const places = await values.evaluateAll(all => all.map(value => value.getBoundingClientRect()).map(({x, height}) => [x, height]));

	expect(places.every(([x]) => x === places[0][0])).toBe(true);
	expect(places.slice(0, 3).map(([, height]) => height)).toEqual([20, 20, 20]);
});

test('an Image that opens something is a button', async ({page, open}) => {
	await open('/');
	const image = example(page, 'Image').getByRole('button', {name: 'Larger'});
	expect(await box(image)).toMatchObject({width: 120, height: 80});

	await image.click();
	expect((await box(image)).width).toBe(240);
	await page.keyboard.press('Enter');
	expect((await box(image)).width).toBe(120);
	await page.keyboard.press('Space');
	expect((await box(image)).width).toBe(240);

	expect(await box(example(page, /^Skeleton/).locator('.skeleton').last())).toMatchObject({width: 120, height: 80});
});

test('the texts of all kinds of fields have the same line', async ({page, open}) => {
	await open('/');
	const row = example(page, /^Table: fields in its rows/).locator('tbody tr').first();
	expect(await row.locator('.frame > :is(input, select)').evaluateAll(all => all.map(field => getComputedStyle(field).lineHeight))).toEqual(['24px', '24px', '24px']);

	// A day is a button.
	expect(await style(example(page, /^A row that is no table/).locator('.frame > button').first(), 'line-height')).toBe('24px');
});

test('small parts stand in the middle of what they belong to', async ({page, open}) => {
	await open('/');
	const item = example(page, 'Timeline').getByRole('listitem').first();
	expect(await middle(item.getByText('Brakes'))).toBe((await box(item)).y + 10);

	const calendar = page.locator('.calendar').first();
	const centre = async (target: Locator) => { const {x, width} = await box(target); return x + width / 2; };
	expect(await centre(calendar.getByRole('button', {name: 'Previous month'}))).toBeCloseTo(await centre(calendar.getByRole('columnheader').first()), 0);
});

test('a Tooltip goes with the mouse, also after a click', async ({page, open}) => {
	await open('/');
	await page.getByRole('button', {name: 'Under the mouse'}).click();
	await expect(page.getByRole('tooltip', {name: 'By Ada'})).toBeVisible();

	await page.mouse.move(0, 0);
	await expect(page.getByRole('tooltip', {name: 'By Ada'})).toHaveCount(0);
});

test('text right on a page has the font of the components', async ({page, open}) => {
	await open('/');
	const font = await style(example(page, 'Text').locator('.text').last(), 'font-family');
	expect(await style(page.locator('body'), 'font-family')).toBe(font);
});

test('Group and Legend: the gaps between items and between rows', async ({page, open}) => {
	await open('/');

	const buttons = example(page, 'Group spacing, rowSpacing').getByRole('button');
	const [first, second, third] = await Promise.all([0, 1, 2].map(index => box(buttons.nth(index))));
	expect([second.x - first.x - first.width, third.y - first.y - first.height]).toEqual([8, 20]);

	const legends = example(page, 'Legend, Swatch').getByRole('list');
	for (const [index, gaps] of [['16px', '8px'], ['10px', '8px']].entries()) {
		expect([await style(legends.nth(index), 'column-gap'), await style(legends.nth(index), 'row-gap')]).toEqual(gaps);
	}
});

test('the titles of a Table stand at the bottom, or in the middle beside a button', async ({page, open}) => {
	await open('/');

	const table = example(page, 'Table: titles in the middle');
	await expect(table.getByRole('columnheader', {name: 'Who'})).toHaveCSS('vertical-align', 'middle');
	await expect(example(page, 'Table: strong, faded and chosen rows').getByRole('columnheader', {name: 'Who'})).toHaveCSS('vertical-align', 'bottom');
});

test('a ListCard: outline, ring, loading, a word longer than the card', async ({page, open}) => {
	await open('/');

	const list = example(page, 'ListCard, outline, highlighted, loading, a long word');
	const card = (title: string) => list.locator('.card', {has: page.getByText(title, {exact: true})});
	const last = page.getByText(/^Last: /);

	await expect(card('Outline')).toHaveCSS('outline', 'rgb(255, 169, 77) solid 2px');
	await expect(card('Highlighted')).toHaveCSS('box-shadow', 'rgb(255, 255, 255) 0px 0px 0px 3px');
	await expect(card('Loading')).toHaveCSS('opacity', '0.5');
	expect((await box(card('Loading'))).height).toBe((await box(card('Outline'))).height);

	await card('Outline').getByRole('button', {name: 'Copy'}).press('Enter');
	await expect(last).toHaveText('Last: copied Outline');

	// Neither with the keyboard nor with the mouse
	await expect(card('Loading').locator('.main')).toHaveAttribute('aria-busy', 'true');
	for (const button of await card('Loading').getByRole('button').all()) {
		await button.press('Enter');
		const {x, y, width, height} = await box(button);
		await page.mouse.click(x + width / 2, y + height / 2);
	}
	await expect(last).toHaveText('Last: copied Outline');

	const long = list.locator('.card').last();
	expect(await long.locator('.main').evaluate(main => main.scrollWidth - main.clientWidth)).toBe(0);
	expect((await box(long)).height).toBeGreaterThan(0);
});

test('the mouse gets to a Tooltip that can be clicked', async ({page, open}) => {
	await open('/');
	const button = page.getByRole('button', {name: 'With a link'});
	await button.hover();

	const link = page.getByRole('tooltip').getByRole('link', {name: 'All by Ada'});
	await expect(link).toBeVisible();
	const [from, to] = [await box(button), await box(link)];
	const y = from.y + from.height / 2;
	await page.mouse.move(from.x + from.width - 2, y);
	await page.mouse.move(to.x + to.width / 2, y, {steps: 30});
	await expect(link).toBeVisible();

	await page.mouse.move(0, 0);
	await expect(link).toHaveCount(0);
});

test('a width counts the padding', async ({page, open}) => {
	await open('/');
	expect((await box(example(page, 'width, minWidth, maxWidth: of any box').getByRole('list'))).width).toBe(200);
});
