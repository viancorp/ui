import type {Locator, Page} from '@playwright/test';
import {expect, takeLog, test} from './page.js';

test('EditableText asks with the text it has, and refuses what is no number', async ({page, open}) => {
	await open('/');
	const row = page.getByRole('group', {name: 'Table and EditableText'}).locator('tbody tr').first();

	await row.getByRole('button', {name: 'Click to change'}).click();
	await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue('Click to change');
	await page.keyboard.type(' changed ');
	await page.keyboard.press('Enter');
	await expect(row.getByRole('button', {name: 'changed'})).toBeVisible();

	await row.getByRole('button', {name: '3', exact: true}).press('Enter');
	await page.keyboard.type('many');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog').getByText('Not a valid value')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(row.getByRole('button', {name: '3', exact: true})).toBeVisible();

	await row.getByRole('button', {name: 'M', exact: true}).click();
	await page.getByRole('dialog').getByRole('combobox').selectOption('L');
	await page.getByRole('dialog').getByRole('button', {name: 'Confirm'}).click();
	await expect(row.getByRole('button', {name: 'L', exact: true})).toBeVisible();
});

test('PageSelector goes to a page that exists', async ({page, open}) => {
	await open('/');
	// The second has a label.
	const selector = page.getByRole('group', {name: 'PageSelector'}).locator('.group:has(> button)').first();
	const go = async (text: string) => {
		await selector.getByRole('button', {name: /^Page/}).click();
		await page.keyboard.type(text);
		await page.keyboard.press('Enter');
		await expect(page.getByRole('dialog')).toHaveCount(0);
	};

	await expect(selector.getByRole('button', {name: 'Previous page'})).toBeDisabled();

	await go('5');
	await expect(selector).toContainText('5/5');
	await expect(selector.getByRole('button', {name: 'Next page'})).toBeDisabled();

	await selector.getByRole('button', {name: /^Page/}).click();

	for (const [wrong, reason] of [['6', 'At most 5'], ['0', 'At least 1'], ['1.5', 'Whole numbers only']]) {
		await page.getByRole('dialog').getByRole('textbox').fill(wrong);
		await page.keyboard.press('Enter');
		await expect(page.getByRole('dialog').getByText(reason)).toBeVisible();
	}

	await page.keyboard.press('Escape');
	await expect(selector).toContainText('5/5');
});

test('a notification can be undone, also over a window', async ({page, open}) => {
	await open('/behaviour');

	await page.getByRole('button', {name: 'Return', exact: true}).click();
	await page.getByRole('button', {name: 'Undo'}).click();
	await expect(page.getByRole('button', {name: 'Undo'})).toHaveCount(0);
	expect(await takeLog(page)).toEqual(['undone']);

	await page.getByRole('button', {name: 'Return', exact: true}).click();
	await page.getByRole('button', {name: 'Confirm', exact: true}).click();
	await page.getByRole('button', {name: 'Undo'}).click();
	expect(await takeLog(page)).toEqual(['undone']);
	await expect(page.getByRole('dialog')).toHaveCount(1);
});

test('Accordion opens with the keyboard, Tooltip with the focus', async ({page, open}) => {
	await open('/');

	const accordion = page.getByRole('group', {name: 'Accordion'}).locator('details').first();
	await accordion.locator('summary').press('Enter');
	await expect(accordion).toHaveAttribute('open', '');

	const tooltip = page.getByRole('tooltip', {name: 'By Ada'});
	await expect(tooltip).toHaveCount(0);
	await page.getByRole('button', {name: 'Under the mouse'}).focus();
	await expect(tooltip).toBeInViewport();
});

test('Progress says how much is done, in a text that can be read on the bar and beside it', async ({page, open}) => {
	await open('/');
	const example = page.getByRole('group', {name: 'Progress'});

	const progress = example.getByRole('progressbar', {name: '45 of 100'});
	await expect(progress).toHaveAttribute('aria-valuenow', '45');
	await expect(progress.locator('.done')).toHaveCSS('clip-path', 'inset(0px 55% 0px 0px)');
	await expect(example.getByRole('progressbar', {name: '0 of 0'})).toHaveAttribute('aria-valuenow', '0');

	await example.getByRole('button', {name: 'Count'}).click();
	await expect(example.getByRole('progressbar', {name: '55 of 100'}).locator('.done')).toHaveCSS('clip-path', 'inset(0px 45% 0px 0px)');
});

test('a loading Button is not pressed, also not with the keyboard', async ({page, open}) => {
	await open('/behaviour');

	await page.getByRole('button', {name: 'Busy'}).press('Enter');
	expect(await takeLog(page)).toEqual([]);
});

test('a loading Button does not send its form, by click or by Enter', async ({page, open}) => {
	await open('/behaviour');

	await page.getByRole('button', {name: 'Send'}).click();
	expect(await takeLog(page)).toEqual(['sent']);

	await page.getByRole('button', {name: 'Toggle loading'}).click();
	await page.getByLabel('In a form').press('Enter');
	await page.getByRole('button', {name: 'Send'}).dispatchEvent('click');
	expect(await takeLog(page)).toEqual([]);
});

test('every colour a component asks for is in the theme, dark and light', async ({page, open}) => {
	await open('/');

	const missing = () => page.evaluate(() => {
		const root = getComputedStyle(document.documentElement);
		const asked = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]).flatMap(rule => rule.cssText.match(/var\(--ui-[\w-]+\)/g) ?? []);
		const inline = [...document.querySelectorAll('[style]')].flatMap(element => element.getAttribute('style')!.match(/var\(--ui-[\w-]+\)/g) ?? []);

		return [...new Set([...asked, ...inline])].map(name => name.slice(4, -1)).filter(name => !root.getPropertyValue(name));
	});

	expect(await missing()).toEqual([]);

	await page.getByRole('switch', {name: 'Light', exact: true}).check();
	await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
	expect(await missing()).toEqual([]);
});

test('a colour with a name can be read in the browser too', async ({page, open}) => {
	await open('/');

	const colours = page.getByRole('group', {name: /^Any CSS colour/});
	await expect(colours.getByRole('button', {name: 'white'}).first()).toHaveCSS('color', 'rgb(16, 17, 19)');
	await expect(colours.getByRole('button', {name: 'black'}).first()).toHaveCSS('color', 'rgb(255, 255, 255)');
	await expect(colours.getByRole('button', {name: 'Tomato'}).nth(1)).toHaveCSS('background-color', 'rgba(255, 99, 71, 0.35)');
});

test('a short notification is as wide as the others', async ({page, open}) => {
	await open('/behaviour');
	await page.getByRole('button', {name: 'Return', exact: true}).click();

	const notification = page.locator('.notification', {hasText: 'Returned'});
	await expect.poll(async () => (await notification.boundingBox())?.width).toBe(300);
});

test('a small window has 440 pixels for its contents', async ({page, open}) => {
	await open('/behaviour');
	await page.getByRole('button', {name: 'Confirm', exact: true}).click();

	const contents = page.getByRole('dialog', {name: 'Sure?'}).locator('> div');
	await expect.poll(async () => (await contents.boundingBox())?.width).toBe(440);
});

// The arrows and the number are the same in a list and in a table.
for (const {name, row, text} of [{name: 'OrderedList', row: 'li', text: '.content'}, {name: 'RowPlace', row: 'tbody tr', text: 'td:first-child'}]) test.describe(name, () => {
	const songs = ['Blue Train', 'Naima', 'So What', 'Take Five'];

	test.beforeEach(({open}) => open('/'));

	const example = (page: Page) => page.getByRole('group', {name, exact: true});
	const button = (page: Page, label: string) => example(page).getByRole('button', {name: label});
	const expectOrder = (page: Page, order: string[]) => expect(example(page).locator(`${row} ${text}`)).toHaveText(order);

	test('the arrows move a row by one, and end with the list', async ({page}) => {
		await expect(button(page, 'Move up: Blue Train')).toBeDisabled();
		await expect(button(page, 'Move down: Take Five')).toBeDisabled();

		await button(page, 'Move down: Blue Train').click();
		await expectOrder(page, ['Naima', 'Blue Train', 'So What', 'Take Five']);
		await button(page, 'Move up: Take Five').click();
		await expectOrder(page, ['Naima', 'Blue Train', 'Take Five', 'So What']);
		await expect(example(page).locator('[data-moved=true]')).toContainText('Take Five');
	});

	test('quick clicks at one spot all move the row they began with', async ({page}) => {
		await example(page).evaluate(list => list.scrollIntoView({block: 'center'}));
		const {x, y, width, height} = (await button(page, 'Move up: So What').boundingBox())!;

		for (let click = 0; click < 3; click++) {
			await page.mouse.click(x + width / 2 + click * 3, y + height / 2 - click * 3);
			await page.waitForTimeout(200);
		}
		await expectOrder(page, ['So What', 'Blue Train', 'Naima', 'Take Five']);

		await page.waitForTimeout(1100);
		await page.mouse.click(x + width / 2, y + height / 2);
		await expectOrder(page, ['So What', 'Naima', 'Blue Train', 'Take Five']);
	});

	test('with the keyboard the focus goes along, to the number at the end of the list', async ({page}) => {
		await button(page, 'Move up: So What').focus();
		await page.keyboard.press('Enter');
		await expectOrder(page, ['Blue Train', 'So What', 'Naima', 'Take Five']);
		await expect(button(page, 'Move up: So What')).toBeFocused();

		await page.keyboard.press('Enter');
		await expectOrder(page, ['So What', 'Blue Train', 'Naima', 'Take Five']);
		await expect(button(page, 'Place 1: So What')).toBeFocused();
	});

	test('a row goes to the place that is typed, if there is one', async ({page}) => {
		const type = async (name: string, place: string) => {
			await button(page, name).click();
			await page.keyboard.type(place);
			await page.keyboard.press('Enter');
		};

		await type('Place 4: Take Five', '1');
		await expectOrder(page, ['Take Five', ...songs.slice(0, 3)]);
		await type('Place 1: Take Five', '99');
		await expect(page.getByText('At most 4')).toBeVisible();
		await page.keyboard.press('ControlOrMeta+a');
		await page.keyboard.type('4');
		await page.keyboard.press('Enter');
		await expectOrder(page, songs);
		await type('Place 2: Naima', '2');
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expectOrder(page, songs);
	});
});

test.describe('Table', () => {
	const example = 'Table: numbers, rows that open, colours of rows and cells';
	const style = (cell: Locator, name: string) => cell.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), name);

	test.beforeEach(({open}) => open('/'));

	test('a coloured row and cell stay as they are under the mouse', async ({page}) => {
		const row = page.getByRole('group', {name: example}).getByRole('row', {name: 'Ada Lovelace'});
		const toPay = row.getByRole('cell', {name: '1050 €'});
		const before = await style(toPay, 'background-color');
		await expect(toPay).toHaveCSS('background-image', 'none');

		await row.hover();
		await expect(toPay).not.toHaveCSS('background-image', 'none');
		expect(await style(toPay, 'background-color')).toBe(before);
	});

	test('a row that opens shows where the keyboard is, and nothing moves', async ({page}) => {
		const row = page.getByRole('group', {name: example}).getByRole('row', {name: 'Grace Hopper'});
		const name = row.getByRole('cell').first();

		await row.scrollIntoViewIfNeeded();
		const before = await row.boundingBox();

		await row.getByRole('button').press('Shift');
		await expect(name).not.toHaveCSS('background-image', 'none');
		await row.hover();
		expect(await row.boundingBox()).toEqual(before);
	});

	test('numbers stand below their title', async ({page}) => {
		const table = page.getByRole('group', {name: example});

		for (const cell of [table.getByRole('columnheader', {name: 'To pay'}), table.getByRole('cell', {name: '55 €'})]) await expect(cell).toHaveCSS('text-align', 'right');
	});

	test('titles and rows are no higher than they need', async ({page}) => {
		expect((await page.getByRole('group', {name: example}).getByRole('columnheader', {name: 'Customer'}).boundingBox())!.height).toBe(34);
		expect((await page.getByRole('group', {name: example}).getByRole('row', {name: 'Ada Lovelace'}).boundingBox())!.height).toBe(44);
	});

	test('a message does not answer to the mouse', async ({page}) => {
		const message = page.getByRole('cell', {name: 'No orders'});

		await message.hover();
		await expect(message).toHaveCSS('background-image', 'none');
	});
});

test('columns of a table have the widths they are given, and never less than they need', async ({page, open}) => {
	const widths = () => page.locator('thead th').evaluateAll(titles => titles.map(title => Math.round(title.getBoundingClientRect().width)));
	const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
	const tableWidth = () => page.locator('table').evaluate(table => Math.round(table.getBoundingClientRect().width));

	// With room: the others share what the first one leaves.
	await open('/places?page=hours&columns=3');
	const [day, ...people] = await widths();
	expect(day).toBe(110);
	expect(people[0]).toBeGreaterThan(200);
	expect(Math.max(...people) - Math.min(...people)).toBeLessThanOrEqual(1);
	expect(Math.abs(sum([day, ...people]) - await tableWidth())).toBeLessThanOrEqual(2);

	await open('/places?page=hours&columns=20');
	expect(await widths()).toEqual([110, ...Array(20).fill(120)]);
	expect(await tableWidth()).toBe(110 + 20 * 120);
});

test('RowPlace leaves the rows of a table low', async ({page, open}) => {
	await open('/');

	const row = page.getByRole('group', {name: 'RowPlace', exact: true}).locator('tbody tr').first();
	expect((await row.boundingBox())!.height).toBeLessThanOrEqual(44);
});

test('fields in a row are texts until they are used, and no row gets higher', async ({page, open}) => {
	await open('/');
	const table = page.getByRole('group', {name: 'Table: fields in its rows'});
	const row = table.locator('tbody tr').first();
	const model = row.getByLabel('Model'), price = row.getByLabel('Price');
	const getFrame = (field: Locator) => field.evaluate(element => {
		const {backgroundImage, borderColor} = getComputedStyle(element.parentElement!);

		return [backgroundImage !== 'none', borderColor !== 'rgba(0, 0, 0, 0)'];
	});
	const getHeights = () => table.locator('tbody tr').evaluateAll(rows => rows.map(row => row.getBoundingClientRect().height));

	const heights = await getHeights();
	expect(heights[0]).toBe(46);
	expect(heights[1]).toBeGreaterThan(46);

	expect(await getFrame(model)).toEqual([false, false]);
	await price.hover();
	await expect.poll(() => getFrame(model)).toEqual([true, false]);
	await expect.poll(() => getFrame(price)).toEqual([true, true]);
	expect(await getFrame(row.getByLabel('Code'))).toEqual([false, false]);

	// The texts begin and end where the titles do.
	const [title, text] = await Promise.all([table.getByRole('columnheader', {name: 'Model'}), model].map(async place => (await place.boundingBox())!.x + await place.evaluate(element => parseFloat(getComputedStyle(element).paddingLeft))));
	expect(Math.abs(title - text)).toBeLessThan(1);

	await expect(price).toHaveValue('€78.00');
	/** Clicks, and waits until the number under the cursor is chosen: what is typed next takes its place. */
	const enter = async () => {
		await price.click();
		await expect.poll(() => price.evaluate((input: HTMLInputElement) => input.selectionEnd! - input.selectionStart!)).toBe(5);
	};

	await enter();
	await expect(price).toHaveValue('78.00');
	await page.keyboard.type('79.999');
	await page.keyboard.press('Enter');
	await expect(row.getByText('At most 2 decimals')).toBeVisible();
	expect(await getHeights()).toEqual(heights);

	await price.click();
	await page.keyboard.press('Escape');
	await expect(price).toHaveValue('€78.00');
	await enter();
	await page.keyboard.type('80.5');
	await page.keyboard.press('Enter');
	await expect(price).toHaveValue('€80.50');
	await expect(price).not.toBeFocused();
	await enter();
	await page.keyboard.press('Delete');
	await page.keyboard.press('Enter');
	await expect(price).toHaveValue('');
});

test('a lit field stays lit under the mouse, two fields in one are one frame, and fields that always show do', async ({page, open}) => {
	await open('/');
	const rows = page.getByRole('group', {name: /^A row that is no table/});
	const row = rows.getByRole('group', {name: 'Bike 101'});
	const look = (field: Locator) => field.locator('..').evaluate(frame => { const {backgroundColor, borderColor} = getComputedStyle(frame); return [backgroundColor, borderColor]; });
	const LIT = 'rgb(255, 212, 59)', NONE = 'rgba(0, 0, 0, 0)';
	const [day, hour, size] = [row.getByLabel('Back'), row.getByLabel('Hour'), row.getByLabel('Size of 101')];

	expect(await look(day)).toEqual([LIT, NONE]);
	expect(await look(hour)).toEqual([LIT, NONE]);
	expect(await look(size)).toEqual([NONE, NONE]);
	await size.hover();
	await expect.poll(() => size.locator('..').evaluate(frame => getComputedStyle(frame).backgroundImage)).not.toBe('none');
	expect((await look(day))[0]).toBe(LIT);

	// One frame of both: without a gap, as far over the line of the texts as that of a single field
	const box = async (target: Locator) => (await target.boundingBox())!;
	const [first, second] = [await box(day.locator('..')), await box(hour.locator('..'))];
	expect(first.x + first.width).toBeCloseTo(second.x, 0);
	const group = await box(row.locator('[data-field=group]'));
	expect([group.x, group.x + group.width]).toEqual([first.x, second.x + second.width]);
	expect(group.width).toBe(200 + 12);
	expect(first.width).toBe(second.width); // whatever a field asks for by itself

	// An app's own button is in line with them.
	const paid = await box(row.getByRole('button', {name: 'Paid'}));
	expect(paid.height).toBe(32);

	const all = rows.getByLabel('Size of all');
	expect(await look(all)).toEqual(['rgb(37, 38, 43)', 'rgb(55, 58, 64)']);
	// That there is a choice shows where the fields always do, in the others only under the mouse.
	await expect(all.locator('..').locator('.arrows')).toBeVisible();
	await expect(rows.getByLabel('Size of 103').locator('..').locator('.arrows')).toBeHidden();

	// Its text is read on the ground of a field, not on what lit it up.
	await hour.focus();
	expect(await hour.locator('..').evaluate(frame => getComputedStyle(frame).color)).toBe('rgb(193, 194, 197)');
});

test('the first click on a code chooses all of it, also when the mouse slips, the second one puts the cursor somewhere', async ({page, open}) => {
	await open('/');
	const code = page.getByLabel('Model of 103');
	const chosen = () => code.evaluate((field: HTMLTextAreaElement) => field.value.slice(field.selectionStart, field.selectionEnd));

	await code.scrollIntoViewIfNeeded();
	const {x, y} = (await code.boundingBox())!;
	await page.mouse.move(x + 10, y + 16);
	await page.mouse.down();
	await page.mouse.move(x + 25, y + 16, {steps: 3});
	await page.mouse.up();
	expect(await chosen()).toBe('Como');

	await page.waitForTimeout(500); // no double click
	await page.mouse.click(x + 10, y + 16);
	expect(await chosen()).toBe('');
	await expect(code).toBeFocused();
});

test('RowText keeps what was typed until it is stored, and gives back what was there', async ({page, open}) => {
	await open('/');
	const row = page.getByRole('group', {name: 'Table: fields in its rows'}).locator('tbody tr').first();
	const model = row.getByLabel('Model');

	await model.fill(' Kenevo ');
	await model.press('Enter');
	await expect(model).toHaveValue(' Kenevo ');
	await expect(model).toHaveValue('Kenevo');

	await model.fill('Tero');
	await model.press('Enter');
	await expect(model).toHaveValue('Tero');
	await expect(model).toHaveValue('Kenevo');

	await model.fill('Something');
	await model.press('Escape');
	await expect(model).toHaveValue('Kenevo');
	await expect(model).not.toBeFocused();

	const note = page.getByRole('group', {name: 'Table: fields in its rows'}).locator('tbody tr').nth(1).getByLabel('Note');
	await expect(note).toHaveAttribute('title', 'Scratch on the frame, seen in August');
});

test('SkeletonRows are as high as the rows after them, and nobody hears them', async ({page, open}) => {
	await open('/');
	const table = page.getByRole('group', {name: 'Table: loading'});
	const getHeights = () => table.locator('tbody tr').evaluateAll(rows => rows.map(row => row.getBoundingClientRect().height));
	const getTitles = () => table.locator('th').evaluateAll(titles => titles.map(title => Math.round(title.getBoundingClientRect().left)));

	const [height, ...others] = await getHeights();
	const titles = await getTitles();
	expect(others.every(other => other === height)).toBe(true);
	await expect(table.getByRole('row')).toHaveCount(1); // the titles

	await table.getByRole('switch').click({force: true});
	await expect(table.getByText('Levo')).toBeVisible();
	expect((await getHeights())[0]).toBe(height);
	expect(await getTitles()).toEqual(titles);
});

test('a table wider than its place moves sideways, and its first columns stay in view', async ({page, open}) => {
	await open('/');
	const table = page.getByRole('group', {name: 'Table: wider than its place'});
	const box = table.locator('.scrollable');
	const getLeft = (cell: Locator) => cell.evaluate(element => Math.round(element.getBoundingClientRect().left));
	const [title, code, model] = [table.getByText('Code', {exact: true}), table.getByRole('cell', {name: 'A-1004'}).last(), table.getByRole('cell', {name: 'Shell jacket'}).nth(3)];
	const before = await Promise.all([title, code, model].map(getLeft));

	await box.scrollIntoViewIfNeeded();
	await box.evaluate(element => element.scrollTo(200, 60));
	expect(await Promise.all([title, code, model].map(getLeft))).toEqual([before[0], before[1], before[2] - 200]);
	expect(before[0] - await getLeft(box)).toBe(40);

	// The titles stay as well, and nothing is seen through the columns that stay.
	const [top, boxTop] = await Promise.all([title, box].map(element => element.evaluate(e => e.getBoundingClientRect().top)));
	expect(top).toBeCloseTo(boxTop, 0);
	const onTop = await code.evaluate(element => {
		const {left, top, height} = element.getBoundingClientRect();
		return document.elementFromPoint(left + 4, top + height / 2) === element;
	});
	expect(onTop).toBe(true);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('a List is as wide as its place, and a line that opens something is one button', async ({page, open}) => {
	await open('/');
	const list = page.getByRole('group', {name: 'List', exact: true}).getByRole('list');
	const lines = list.getByRole('listitem');

	await expect(lines).toHaveCount(5);
	await expect(lines.last().getByRole('button')).toHaveCount(0);

	// The button reaches further, its text does not.
	const text = (await lines.nth(0).locator('.text').boundingBox())!;
	const code = (await lines.nth(0).locator('code').boundingBox())!;
	const plain = (await lines.last().locator('.text').boundingBox())!;
	const own = (await list.boundingBox())!;
	expect(code.x).toBeCloseTo(own.x, 0);
	expect(plain.x).toBeCloseTo(own.x, 0);
	expect(text.x).toBeGreaterThan(code.x);
	expect((await lines.nth(0).getByRole('button').boundingBox())!.width).toBeCloseTo(own.width + 16, 0);
	expect((await lines.last().boundingBox())!.height).toBeGreaterThanOrEqual(44);

	await lines.nth(1).getByRole('button').press('Enter');
	await expect(page.getByRole('group', {name: 'Table and EditableText'}).getByRole('button', {name: 'Naima'}).first()).toBeVisible();
});

test('a List that loads has lines as high as those that come', async ({page, open}) => {
	await open('/');
	const loading = page.getByRole('group', {name: 'List, loading'}).locator('ul');

	await expect(loading).toHaveAttribute('aria-busy', 'true');
	await expect(loading.locator('li')).toHaveCount(3);
	expect((await loading.boundingBox())!.height).toBe(3 * 44);
});

test('a dense Table has rows as high as their fields, with a rule between the columns', async ({page, open}) => {
	await open('/');
	const table = page.getByRole('group', {name: 'Table: dense, with fields'}).getByRole('table');
	const heights = await table.locator('tbody tr').evaluateAll(rows => rows.map(row => row.getBoundingClientRect().height));

	expect(new Set(heights)).toEqual(new Set([34]));
	await expect(table.locator('tbody tr').first().locator('td').first()).toHaveCSS('border-right-width', '1px');
	await expect(table.locator('tbody tr').first().locator('td').last()).toHaveCSS('border-right-width', '0px');
	await expect(table.locator('th').last()).toHaveCSS('border-top-right-radius', '0px');
});

test('a column of a Grid has a fixed width, and the other takes the rest', async ({page, open}) => {
	await open('/');
	const buttons = page.getByRole('group', {name: 'Grid: a column of a fixed width'}).getByRole('button');
	const width = async (index: number) => (await buttons.nth(index).boundingBox())!.width;
	const place = (await page.getByRole('group', {name: 'Grid: a column of a fixed width'}).boundingBox())!.width;

	expect(await width(1)).toBe(120);
	expect(await width(0)).toBeCloseTo(place - 120 - 16, 0);
});

test('a click on a title sorts the rows, and nothing moves while they change', async ({page, open}) => {
	await open('/');
	const table = page.getByRole('group', {name: 'Table: sorted by its titles'});
	const codes = () => table.locator('tbody tr td:first-child').allTextContents();
	const title = table.getByRole('columnheader', {name: 'Counted'});
	const button = title.getByRole('button');
	const widths = () => table.locator('th').evaluateAll(all => all.map(one => one.getBoundingClientRect().width));
	const before = [await widths(), (await title.boundingBox())!.height];
	expect(await codes()).toEqual(['A10', 'A2', 'B1', 'A1']);

	// Also in the padding of the cell
	await title.click({position: {x: 4, y: before[1] as number - 4}});
	await expect(title).toHaveAttribute('aria-sort', 'ascending');
	expect(await codes()).toEqual(['A2', 'B1', 'A10', 'A1']);
	expect([await widths(), (await title.boundingBox())!.height]).toEqual(before);

	await table.getByRole('row', {name: 'B1'}).getByRole('button').click({clickCount: 6});
	await expect(table.getByRole('row', {name: 'B1'})).toContainText('6');
	expect(await codes()).toEqual(['A2', 'B1', 'A10', 'A1']);

	await button.press('Enter');
	await expect(title).toHaveAttribute('aria-sort', 'descending');
	expect(await codes()).toEqual(['A1', 'B1', 'A10', 'A2']);
	await button.press('Enter');
	await expect(title).not.toHaveAttribute('aria-sort');
	expect(await codes()).toEqual(['A10', 'A2', 'B1', 'A1']);

	await table.getByRole('button', {name: 'Code'}).click();
	expect(await codes()).toEqual(['A1', 'A2', 'A10', 'B1']);
	// Beside a filter: small first
	await table.getByRole('button', {name: 'Size'}).click();
	expect(await codes()).toEqual(['A2', 'A10', 'A1', 'B1']);
	await table.getByLabel('Size shown').selectOption('M');
	expect(await codes()).toEqual(['A10', 'A1']);
});

test('the title of a column of numbers ends where they end', async ({page, open}) => {
	await open('/');
	const table = page.getByRole('group', {name: 'Table: sorted by its titles'});
	const right = (selector: string) => table.locator(selector).evaluate(element => {
		const range = document.createRange();
		range.selectNodeContents(element);

		return Math.round(range.getBoundingClientRect().right);
	});

	expect(await right('.words:text("Counted")')).toBe(await right('tbody tr:first-child td:nth-child(3)'));
});
