/*
 * Generates the component docs: prop tables in docs/*.md from the types, defaults and comments in the source, the component list in README.md, and
 * the README.md in the repository root. Run with `pnpm readmes`. tests/unit/readmes.test.ts fails if the files are outdated.
 */
import {existsSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import ts from 'typescript';

const LIB = 'src/lib';

/** Groups of the component list, by folder of src/lib. */
const GROUPS: Record<string, string> = {
	layout: 'Layout',
	text: 'Text',
	buttons: 'Buttons',
	fields: 'Fields',
	data: 'Tables, lists and data',
	dates: 'Dates',
	feedback: 'Feedback',
	floating: 'Menus',
	modals: 'Windows',
	notifications: 'Notifications',
	charts: 'Charts',
	press: 'Touch',
};

/** Readable text for computed defaults. */
const PLAIN_DEFAULTS: Record<string, string> = {
	'pageLanguage()': 'page language',
	'value => value.toLocaleString(pageLanguage())': 'page language',
	'new Date()': 'today',
	'() => true': '',
	'[null, null]': '',
	'fits ? \'var(--ui-gap)\' : \'md\'': '`\'md\'`',
	'fits ? \'flex-start\' : \'center\'': '`\'center\'`',
	'start ? \'3px 10px\' : \'sm\'': '`\'sm\'`',
};

/** Links for shared types. */
const SHARED_TYPES: Record<string, string> = {
	Color: 'shared.md#color',
	Length: 'shared.md#size-and-length',
	Size: 'shared.md#size-and-length',
	Choice: 'shared.md#choice',
	TableColumn: 'Table.md#widths-of-columns',
	RowOrder: 'RowPlace.md#roworder',
	TableSort: 'Table.md#tablesort',
	SortColumn: 'Table.md#sortcolumn',
	Snippet: 'https://svelte.dev/docs/svelte/snippet',
};

/** Readable names for types. */
const PLAIN_TYPES: Record<string, string> = {
	'Answer<IsNumber, Nullable>': 'string | number | null',
	'FieldProps[\'rightSection\']': 'Snippet',
	'HTMLDetailsAttributes[\'open\']': 'boolean',
	'HTMLImgAttributes[\'src\']': 'string',
	'HTMLImgAttributes[\'alt\']': 'string',
	'HTMLImgAttributes[\'onclick\']': '(event: MouseEvent) => void',
	'Item[\'value\']': 'string',
	'readonly Key[]': '(string | number)[]',
	'=> Key': '=> string | number',
	'readonly (readonly string[])[]': 'string[][]',
	'MouseEvent & {currentTarget: HTMLButtonElement}': 'MouseEvent',
};

export interface Member {
	name: string;
	/** Members of the union */
	types: string[];
	required: boolean;
	bindable: boolean;
	/** In Markdown */
	default?: string;
	text: string;
}

export interface Props {
	members: Map<string, Member>;
	/** Accepts `SpacingProps` */
	hasSpacing: boolean;
	/** Accepts all attributes of its element */
	hasRest: boolean;
	/** Single attributes of its element, from `Pick` */
	picked: string[];
}

interface Source {
	file: string;
	code: string;
	ast: ts.SourceFile;
	/** Destructured `$props()`, with defaults */
	given: Map<string, {default?: string, bindable: boolean}>;
}

type Declaration = ts.InterfaceDeclaration | ts.TypeAliasDeclaration;

const files = (folder: string) => readdirSync(folder, {recursive: true, withFileTypes: true})
	.filter(entry => entry.isFile())
	.map(entry => join(entry.parentPath, entry.name))
	.sort();

function readSource(file: string): Source {
	const code = readFileSync(file, 'utf8');
	const script = file.endsWith('.svelte') ? [...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(([, text]) => text).join('\n') : code;
	const ast = ts.createSourceFile(file, script, ts.ScriptTarget.Latest, true);
	const given: Source['given'] = new Map();

	ts.forEachChild(ast, node => {
		if (!ts.isVariableStatement(node)) return;

		for (const {name, initializer} of node.declarationList.declarations) {
			if (initializer?.getText() !== '$props()' || !ts.isObjectBindingPattern(name)) continue;

			for (const element of name.elements) {
				if (element.dotDotDotToken) continue;

				const value = element.initializer?.getText();
				const bound = value?.match(/^\$bindable\((.*)\)$/s);
				given.set((element.propertyName ?? element.name).getText(), {default: bound ? bound[1] || undefined : value, bindable: Boolean(bound)});
			}
		}
	});

	return {file, code, ast, given};
}

const sources = files(LIB).filter(file => /\.(svelte|ts)$/.test(file)).map(readSource);
const sourceOf = (name: string) => sources.find(({file}) => basename(file) === `${name}.svelte`);

function declarations({ast}: Source): Declaration[] {
	return ast.statements.filter(node => ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node));
}

/** Prefers a declaration in the same file. */
function find(name: string, near?: Source): {node: Declaration, source: Source} | undefined {
	for (const source of near ? [near, ...sources] : sources) {
		const node = declarations(source).find(declaration => declaration.name.text === name);
		if (node) return {node, source};
	}

	return undefined;
}

const squeeze = (text: string) => text.replace(/\s+/g, ' ').trim();

function commentOf(node: ts.Node): string {
	const [doc] = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc).slice(-1);

	return squeeze(ts.getTextOfJSDocComment(doc?.comment) ?? '');
}

/** Constraints of type parameters, e.g. `boolean` for `Nullable extends boolean`. */
function constraintsOf(node: Declaration): Map<string, string> {
	return new Map(node.typeParameters?.flatMap(({name, constraint}) => constraint ? [[name.text, constraint.getText()] as const] : []));
}

/** Members of a union type, as text. */
function typesOf(type: ts.TypeNode, constraints: Map<string, string>): string[] {
	if (ts.isUnionTypeNode(type)) return [...new Set(type.types.flatMap(part => typesOf(part, constraints)))];
	if (ts.isParenthesizedTypeNode(type)) return typesOf(type.type, constraints);

	// Aliases of unions are written out.
	const named = ts.isTypeReferenceNode(type) && !SHARED_TYPES[type.getText()] ? find(type.getText())?.node : undefined;
	if (named && ts.isTypeAliasDeclaration(named) && ts.isUnionTypeNode(named.type)) return typesOf(named.type, constraints);

	let text = squeeze(type.getText());

	for (const [written, plain] of Object.entries(PLAIN_TYPES)) text = text.replaceAll(written, plain);

	text = text
		.replace(/\b\w+ extends true \? ([^:]+) : [\w ]+/g, '$1')
		.replace(/^readonly /, '')
		.replace(/\bChoice<[^>]*>/g, 'Choice')
		.replace(/\breadonly (\w+\[\])/g, '$1');

	// An array of a union needs brackets.
	for (const [name, constraint] of constraints) {
		text = text.replace(new RegExp(`\\b${name}\\b(\\[\\])?`, 'g'), (_, list = '') => list && constraint.includes('|') ? `(${constraint})${list}` : constraint + list);
	}

	// A constraint can be a union.
	return /^[\w ]+( \| [\w ]+)+$/.test(text) ? text.split(' | ') : [text];
}

const nothing = (): Props => ({members: new Map(), hasSpacing: false, hasRest: false, picked: []});

/** Names in `'a' | 'b' | keyof C`. */
function namesIn(type: ts.TypeNode, source: Source): string[] {
	if (ts.isUnionTypeNode(type)) return type.types.flatMap(part => namesIn(part, source));
	if (ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal)) return [type.literal.text];
	if (ts.isTypeOperatorNode(type)) return [...resolve(type.type, source).members.keys()];

	throw new Error(`${source.file}: can't read ${type.getText()}`);
}

function mergeProps(all: Props[]): Props {
	const joined = nothing();

	for (const {members, hasSpacing, hasRest, picked} of all) {
		for (const [name, member] of members) joined.members.set(name, member);
		joined.hasSpacing ||= hasSpacing;
		joined.hasRest ||= hasRest;
		joined.picked.push(...picked);
	}

	return joined;
}

/** Merges the members of a union of objects. Required only if required in all of them. */
function eitherOf(shapes: Props[]): Props {
	const joined = mergeProps(shapes);

	for (const name of joined.members.keys()) {
		const all = shapes.map(({members}) => members.get(name));
		const real = all.filter(member => member !== undefined && member.types.join() !== 'undefined');
		const types = [...new Set(real.flatMap(member => member!.types))].filter(type => type !== 'undefined');

		joined.members.set(name, {
			...real[0]!,
			types: types.includes('true') && types.includes('false') ? ['boolean'] : types,
			required: all.every(member => member?.required),
			text: [...new Set(real.map(member => member!.text))].filter(Boolean).join(' '),
		});
	}

	return joined;
}

function resolveReference(name: string, args: readonly ts.TypeNode[], source: Source): Props {
	if (name === 'SpacingProps') return {...nothing(), hasSpacing: true};
	if (name === 'BoxProps') return {...nothing(), hasSpacing: true, hasRest: true};
	if (/^(HTML|SVG)\w*Attributes$/.test(name)) return {...nothing(), hasRest: true};

	if (name === 'ComponentProps') return propsOf(`${args[0].getText().replace('typeof ', '')}Props`);

	if (name === 'Omit') {
		const props = resolve(args[0], source);
		const left = new Set(namesIn(args[1], source));

		return {...props, members: new Map([...props.members].filter(([member]) => !left.has(member)))};
	}

	if (name === 'Pick') {
		const props = resolve(args[0], source);
		const taken = namesIn(args[1], source);

		return {
			...nothing(),
			members: new Map([...props.members].filter(([member]) => taken.includes(member))),
			picked: props.hasRest ? taken.filter(member => !props.members.has(member)) : [],
		};
	}

	const found = find(name, source);
	if (!found) throw new Error(`${source.file}: there is no ${name}`);

	return resolveDeclaration(found.node, found.source);
}

function resolve(type: ts.TypeNode, source: Source): Props {
	if (ts.isParenthesizedTypeNode(type)) return resolve(type.type, source);
	if (ts.isIntersectionTypeNode(type)) return mergeProps(type.types.map(part => resolve(part, source)));
	if (ts.isUnionTypeNode(type)) return eitherOf(type.types.map(part => resolve(part, source)));
	if (ts.isTypeLiteralNode(type)) return resolveMembers(type.members, new Map());
	if (ts.isTypeReferenceNode(type)) return resolveReference(type.typeName.getText(), type.typeArguments ?? [], source);

	throw new Error(`${source.file}: can't read ${type.getText()}`);
}

function resolveMembers(nodes: ts.NodeArray<ts.TypeElement>, constraints: Map<string, string>): Props {
	const props = nothing();

	for (const node of nodes) {
		if (!ts.isPropertySignature(node) || !node.type) continue;

		const name = node.name.getText().replaceAll('\'', '');
		// Documented in shared.md
		if (name === 'class' || name === 'style') continue;

		props.members.set(name, {
			name,
			types: typesOf(node.type, constraints),
			required: !node.questionToken,
			bindable: false,
			text: commentOf(node),
		});
	}

	return props;
}

function resolveDeclaration(node: Declaration, source: Source): Props {
	if (ts.isTypeAliasDeclaration(node)) return resolve(node.type, source);

	const inherited = (node.heritageClauses ?? []).flatMap(({types}) => types)
		.map(({expression, typeArguments}) => resolveReference(expression.getText(), typeArguments ?? [], source));
	const props = mergeProps([...inherited, resolveMembers(node.members, constraintsOf(node))]);

	// Own props first, then inherited ones.
	const own = node.members.flatMap(member => member.name ? [member.name.getText().replaceAll('\'', '')] : []);
	const order = (name: string) => own.includes(name) ? own.indexOf(name) : own.length;
	props.members = new Map([...props.members].sort(([a], [b]) => order(a) - order(b)));

	return props;
}

/** Source of a component: CardTitle.svelte for `CardTitleProps`, CardRoot.svelte for `CardProps`. */
function componentOf(type: string): Source | undefined {
	const name = type.replace(/Props$/, '');

	return type.endsWith('Props') ? sourceOf(name) ?? sourceOf(`${name}Root`) : undefined;
}

/** Props of a component, or members of another type. */
export function propsOf(type: string): Props {
	const component = componentOf(type);
	const found = find(type, component);
	// Components without a props type use `BoxProps`.
	const isBox = component?.code.includes('$props()');
	const props = found ? resolveDeclaration(found.node, found.source) : isBox ? resolveReference('BoxProps', [], component!) : nothing();

	if (!component) return props;

	if (component.given.has('children') && !props.members.has('children')) {
		props.members.set('children', {name: 'children', types: ['Snippet'], required: false, bindable: false, text: 'Content.'});
	}

	// Props passed on to another component have its defaults.
	const others = [...component.code.matchAll(/<(Field|Choices|TextInput|Skeleton)\b[^>]*\{\.\.\./g)].flatMap(([, name]) => sourceOf(name) ?? []);

	for (const member of props.members.values()) {
		const given = [component, ...others].map(source => source.given.get(member.name)).find(Boolean);
		const value = given?.default && squeeze(given.default);

		if (given) member.default = value && (PLAIN_DEFAULTS[value] ?? `\`${value}\``);
		member.bindable = component.given.get(member.name)?.bindable ?? false;
	}

	return props;
}

/** Tag that receives the rest props. */
function elementOf(type: string): string | undefined {
	// `<div>` while disabled
	if (type === 'EditableTextProps') return 'button';

	const code = componentOf(type)?.code.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<!--[\s\S]*?-->/g, '');

	// `=>` in attributes is not the end of the tag.
	const element = code?.match(/<(\w+)\s(?:=>|[^>])*?\{\.\.\.(?:box\.)?(?:rest|props)\}/)?.[1];

	return element && /^[A-Z]/.test(element) ? elementOf(`${element}Props`) : element;
}

const isSnippet = ({types}: Member) => types.every(type => type.startsWith('Snippet'));
const isEvent = ({name, types}: Member) => /^on[a-z]/.test(name) && types.some(type => type.includes('=>'));

function typeCell(types: string[], from: string): string {
	return types.map(type => {
		const [, name, list = ''] = type.match(/^(\w+)(\[\]|<.*>)?$/) ?? [];
		const target = name && (SHARED_TYPES[name] ?? typeLinks().get(name));
		const code = `\`${type}\``.replaceAll('|', '\\|');
		if (!target) return code;

		const href = target.startsWith(`${from}#`) ? target.slice(from.length) : target;

		return `[\`${name}\`](${href})${list && `\`${list}\``}`.replaceAll('|', '\\|');
	}).join(' \\| ');
}

function table(title: string, members: Member[], from: string): string[] {
	if (!members.length) return [];

	const hasDefaults = members.some(member => member.default !== undefined || member.required);
	const rows = [...members.filter(({required}) => required), ...members.filter(({required}) => !required)].map(member => [
		`\`${member.name}\``,
		typeCell(member.types, from),
		...hasDefaults ? [member.required ? '**required**' : member.default?.replaceAll('|', '\\|') ?? ''] : [],
		[member.text.replaceAll('|', '\\|').replace(/([^.!?:])$/, '$1.'), member.bindable && 'Bindable.'].filter(Boolean).join(' '),
	]);

	return [
		`| ${[title, 'Type', ...hasDefaults ? ['Default'] : [], 'Description'].join(' | ')} |`,
		`|${' --- |'.repeat(hasDefaults ? 4 : 3)}`,
		...rows.map(row => `|${row.map(cell => cell ? ` ${cell} ` : ' ').join('|')}|`),
		'',
	];
}

/** Generated content for a type. */
export function tablesOf(type: string, from: string): string {
	const {members, hasSpacing, hasRest, picked} = propsOf(type);
	const all = [...members.values()];

	if (!componentOf(type)) return table('Property', all, from).join('\n').trim();

	const element = elementOf(type);
	const others = hasRest && `attributes of ${element ? `\`<${element}>\`` : 'the element'}`;
	const spacing = hasSpacing && '[spacing and width props](shared.md#spacing-and-width)';
	const attributes = picked.length > 0 && picked.map(name => `\`${name}\``).join(', ');
	const shared = [spacing, others, attributes].filter(Boolean).join(', ');

	return [
		...table('Prop', all.filter(member => !isSnippet(member) && !isEvent(member)), from),
		...table('Snippet', all.filter(isSnippet), from),
		...table('Event', all.filter(isEvent), from),
		shared && `Also: ${shared}.`,
		!all.length && !shared && 'None.',
	].filter(line => line !== false && line !== undefined).join('\n').trim();
}

const MARKED = /<!-- (props|type): (\w+) -->\n[\s\S]*?<!-- end -->/g;

const docs = () => readdirSync('docs').filter(file => file.endsWith('.md')).sort();

let links: Map<string, string> | undefined;

/** Types with their own heading in the docs. */
function typeLinks(): Map<string, string> {
	links ??= new Map(docs().flatMap(file => [...readFileSync(join('docs', file), 'utf8').matchAll(/^#+ `?(\w+)`?\n(?:(?!#)[\s\S])*?<!-- type: (\w+) -->/gm)]
		.filter(([, heading, type]) => heading === type)
		.map(([, type]) => [type, `${file}#${type.toLowerCase()}`] as const)));

	return links;
}

export function fillReadme(file: string, text: string): string {
	return text.replace(MARKED, (_, kind: string, type: string) => `<!-- ${kind}: ${type} -->\n\n${tablesOf(type, file)}\n\n<!-- end -->`);
}

/** Public components with folder and parts. */
export function components(): {name: string, folder: string, parts: string[]}[] {
	const index = readFileSync(`${LIB}/index.ts`, 'utf8');

	const single = [...index.matchAll(/default as (\w+).*? from '\.\/(\w+)\//g)].map(([, name, folder]) => ({name, folder, parts: [] as string[]}));
	const withParts = [...index.matchAll(/export \{([A-Z]\w+)\} from '\.\/(\w+)\/([\w-]+)\.js'/g)].flatMap(([, name, folder, file]) => {
		const code = readFileSync(`${LIB}/${folder}/${file}.ts`, 'utf8');
		const parts = [...code.match(/Object\.assign\(\w+, \{([^}]*)\}/)?.[1].matchAll(/(\w+):/g) ?? []].map(([, part]) => part);

		return parts.length ? [{name, folder, parts}] : [];
	});

	return [...single, ...withParts].sort((a, b) => a.name.localeCompare(b.name));
}

/** Description of a component: first line below the title. */
const aboutOf = (name: string) => existsSync(`docs/${name}.md`) ? readFileSync(`docs/${name}.md`, 'utf8').split('\n')[2] : '';

function listOfComponents(): string {
	const all = components();

	return Object.entries(GROUPS).map(([folder, title]) => [
		`### ${title}`,
		'',
		'| Component | Description |',
		'| --- | --- |',
		...all.filter(component => component.folder === folder).map(({name}) => `| [${name}](docs/${name}.md) | ${aboutOf(name)} |`),
	].join('\n')).join('\n\n');
}

const fillList = (text: string) => text.replace(/<!-- components -->[\s\S]*?<!-- end -->/, () => `<!-- components -->\n\n${listOfComponents()}\n\n<!-- end -->`);

/** Adapts relative links for the README in the repository root. */
const fromRoot = (text: string) => text.replace(/\]\((?!https?:|#)([^)]+)\)/g, '](packages/ui/$1)');

/** All generated files with their content. */
export function readmes(): Map<string, string> {
	const readme = fillList(readFileSync('README.md', 'utf8'));

	return new Map([
		...docs().map(file => [join('docs', file), fillReadme(file, readFileSync(join('docs', file), 'utf8'))] as const),
		['README.md', readme],
		['../../README.md', fromRoot(readme)],
	]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	process.chdir(dirname(import.meta.dirname));

	for (const [file, text] of readmes()) writeFileSync(file, text);
}
