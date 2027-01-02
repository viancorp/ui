# Layout

Elements directly on a page or in a window have a gap of `--ui-gap` (16 px). Do not add margins between them.

| Goal | Markup |
| --- | --- |
| Sticky title or buttons | `<TopBar>` as the first element |
| Page or full-screen window, only the list scrolls | `<TopBar>...</TopBar> <Scrollable fills toEdge>...</Scrollable>` |
| Smaller window, only the list scrolls (on phones the whole window) | `<Stack fits> <TopBar>...</TopBar> <Scrollable fills>...</Scrollable> </Stack>` |
| Columns that scroll separately | `<Stack fits>` in each `Grid.Col`. A shared `TopBar` goes before the `Grid` |
| Two lists, one above the other | `<Stack fits>` with `<Scrollable fills>` and `<Scrollable height="auto" atLeast={200}>` |
| Column with fixed width | `<Grid.Col width={340}>`, `<Grid.Col span="auto">` for the other one |
| Sticky column | `<Grid.Col stays>` |
| Actions on a selection | `{#if selected.length}<ActionBar>...</ActionBar>{/if}` |
| Empty page | `<CenterTitle>` |
| Loading page | `<Loader centered/>` |

```svelte
<TopBar>
	<Title order={3}>Albums</Title>

	{#snippet end()}<Button color="green">New</Button>{/snippet}
</TopBar>

<Scrollable fills toEdge>
	<Table>...</Table>
</Scrollable>
```

Components: [AppFrame](AppFrame.md), [TopBar](TopBar.md), [Scrollable](Scrollable.md), [Stack](Stack.md), [Grid](Grid.md), [ActionBar](ActionBar.md).

## Variables

| Variable | Description |
| --- | --- |
| `--ui-page-padding` | Padding of the page |
| `--ui-gap` | Gap between elements of a page or window |
| `--ui-side-bar`, `--ui-top-bar`, `--ui-bottom-bar` | Size of the menus in `AppFrame` |
| `--ui-ground` | Background of `TopBar` and sticky columns. Set it on containers with another background |
| `--ui-list-least` | Minimum height of a `Scrollable fills` on a page |
| `--ui-page-scrollbar` | `stable`: reserves space for the scrollbar |

---

[All components](../README.md#components)
