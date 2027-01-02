import TableRoot from './TableRoot.svelte';
import TableTitle from './TableTitle.svelte';

// The type is written out: svelte-package leaves out the declarations of what it can't name.
export const Table: typeof TableRoot & {Title: typeof TableTitle} = /* @__PURE__ */ Object.assign(TableRoot, {Title: TableTitle});
