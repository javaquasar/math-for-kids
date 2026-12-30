import {
  checkLibraryBagList, checkLibraryPrimeList, isLibraryBagList, isLibraryPrimeChoices, isLibraryPrimeCopies,
  isLibraryPrimeList, libraryPrimeKey, readLibraryBagSize,
  type LibraryBagEntryError, type LibraryPrimeChoices, type LibraryProductListResult,
} from "../math/library-products";

export { libraryBagPair, libraryPrimeLimits, libraryPrimeProduct, libraryPrimeSymbols } from "../math/library-products";
export type { LibraryPrimeChoices, LibraryProductListResult } from "../math/library-products";

export type LibraryProductsKind = "bags" | "primes";
export type LibraryProductsError = LibraryBagEntryError | "duplicate";

export function productsForLibraryProblem(id: string): LibraryProductsKind | undefined {
  switch (id) {
    case "M064": return "bags";
    case "M072": return "primes";
  }
}

type BagWork = { input: string; editing: number | null; entries: readonly number[] };
type PrimeWork = { input: LibraryPrimeChoices; entries: readonly LibraryPrimeChoices[] };
type WorkFlags = { open: boolean; checked: boolean; error: LibraryProductsError | null };

type BagDraft = BagWork & WorkFlags & { kind: "bags"; undo: readonly BagWork[] };
type PrimeDraft = PrimeWork & WorkFlags & { kind: "primes"; undo: readonly PrimeWork[] };
export type LibraryProductsDraft = BagDraft | PrimeDraft;

export type LibraryProductsAction =
  | { kind: "open" | "close" | "check" | "undo" | "clear" | "add" | "cancelEdit" }
  | { kind: "enterSize"; value: string }
  | { kind: "chooseCopies"; position: number; value: number }
  | { kind: "edit" | "remove"; position: number };

const undoLimit = 20;
const inputLimit = 64;
const unsupportedBagInput = /[^0-9.,\s+−?-]/gu;

function emptyBagWork(): BagWork {
  return { input: "", editing: null, entries: [] };
}

function emptyPrimeWork(): PrimeWork {
  return { input: [0, 0, 0, 0], entries: [] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isEntryPosition(position: unknown, length: number): position is number {
  return typeof position === "number" && Number.isInteger(position) && position >= 0 && position < length;
}

function normalizeBagInput(input: string): string {
  // Mark the clipped prefix invalid so a longer entry cannot become a valid size.
  const bounded = input.length > inputLimit ? input.slice(0, inputLimit - 1) + "?" : input;
  return bounded.replace(unsupportedBagInput, "?");
}

function isBagWork(value: unknown): value is BagWork {
  return isRecord(value) && typeof value.input === "string" && value.input === normalizeBagInput(value.input) &&
    isLibraryBagList(value.entries) && (value.editing === null || isEntryPosition(value.editing, value.entries.length));
}

function isPrimeWork(value: unknown): value is PrimeWork {
  return isRecord(value) && isLibraryPrimeChoices(value.input) && isLibraryPrimeList(value.entries);
}

function readBagEntry({ input, editing, entries }: BagWork): number | LibraryProductsError {
  const size = readLibraryBagSize(input);
  if (typeof size === "number" && entries.some((entry, position) => position !== editing && entry === size)) {
    return "duplicate";
  }
  return size;
}

function primeEntryError({ input, entries }: PrimeWork): "duplicate" | undefined {
  const key = libraryPrimeKey(input);
  return entries.some(entry => libraryPrimeKey(entry) === key) ? "duplicate" : undefined;
}

export function readLibraryProducts(kind: LibraryProductsKind, saved: unknown): LibraryProductsDraft {
  if (isRecord(saved) && saved.kind === kind && typeof saved.open === "boolean" && typeof saved.checked === "boolean" &&
    (!saved.checked || saved.error === null) && Array.isArray(saved.undo) && saved.undo.length <= undoLimit) {
    const { open, checked, error } = saved;
    const undo: unknown[] = Array.from(saved.undo);
    if (kind === "bags" && isBagWork(saved) && undo.every(isBagWork)) {
      const entry = error === null ? null : readBagEntry(saved);
      if (typeof entry !== "number" && error === entry) {
        const { input, editing, entries } = saved;
        return { kind, open, checked, error: entry, input, editing, entries, undo };
      }
    }
    if (kind === "primes" && isPrimeWork(saved) && undo.every(isPrimeWork)) {
      const predicted = error === null ? null : primeEntryError(saved);
      if (predicted !== undefined && error === predicted) {
        const { input, entries } = saved;
        return { kind, open, checked, error: predicted, input, entries, undo };
      }
    }
  }

  const flags = { open: false, checked: false, error: null, undo: [] };
  return kind === "bags" ? { kind, ...flags, ...emptyBagWork() } : { kind, ...flags, ...emptyPrimeWork() };
}

function recordBagWork(draft: BagDraft, work: BagWork): BagDraft {
  const { entries, input, editing } = draft;
  return { ...draft, ...work, checked: false, error: null, undo: [...draft.undo.slice(1 - undoLimit), { entries, input, editing }] };
}

function recordPrimeWork(draft: PrimeDraft, work: PrimeWork): PrimeDraft {
  const { entries, input } = draft;
  return { ...draft, ...work, checked: false, error: null, undo: [...draft.undo.slice(1 - undoLimit), { entries, input }] };
}

function editBagWork(draft: BagDraft, action: LibraryProductsAction): BagDraft {
  switch (action.kind) {
    case "enterSize": {
      const input = normalizeBagInput(action.value);
      return { ...draft, input, checked: false, error: null };
    }
    case "add": {
      const size = readBagEntry(draft);
      if (typeof size !== "number") return { ...draft, error: size, checked: false };
      const { entries, editing } = draft;
      if (editing !== null && entries[editing] === size) {
        return { ...draft, input: "", editing: null, checked: false, error: null };
      }
      const next = editing === null ? [...entries, size] : entries.map((entry, position) => position === editing ? size : entry);
      return recordBagWork(draft, { input: "", editing: null, entries: next });
    }
    case "edit": {
      if (!isEntryPosition(action.position, draft.entries.length)) return draft;
      return { ...draft, editing: action.position, input: String(draft.entries[action.position]), checked: false, error: null };
    }
    case "cancelEdit":
      return draft.editing === null ? draft : { ...draft, editing: null, input: "", checked: false, error: null };
    case "remove": {
      if (!isEntryPosition(action.position, draft.entries.length)) return draft;
      const entries = draft.entries.filter((_, position) => position !== action.position);
      const { input, editing } = draft;
      if (editing === action.position) return recordBagWork(draft, { entries, input: "", editing: null });
      const nextEditing = editing !== null && editing > action.position ? editing - 1 : editing;
      return recordBagWork(draft, { entries, input, editing: nextEditing });
    }
    case "clear":
      return draft.entries.length || draft.input ? recordBagWork(draft, emptyBagWork()) : { ...draft, checked: false, error: null };
    case "undo": {
      const previous = draft.undo.at(-1);
      if (!previous) return draft;
      const { input, editing, entries } = previous;
      return { ...draft, input, editing, entries, checked: false, error: null, undo: draft.undo.slice(0, -1) };
    }
    default: return draft;
  }
}

function editPrimeWork(draft: PrimeDraft, action: LibraryProductsAction): PrimeDraft {
  switch (action.kind) {
    case "chooseCopies": {
      const { position, value } = action;
      if (!isLibraryPrimeCopies(position, value)) return draft;
      const input: [number, number, number, number] = [...draft.input];
      input[position] = value;
      return { ...draft, input, checked: false, error: null };
    }
    case "add": {
      const error = primeEntryError(draft);
      if (error) return { ...draft, error, checked: false };
      return recordPrimeWork(draft, { input: draft.input, entries: [...draft.entries, draft.input] });
    }
    case "remove":
      return isEntryPosition(action.position, draft.entries.length) ? recordPrimeWork(draft, {
        input: draft.input, entries: draft.entries.filter((_, position) => position !== action.position),
      }) : draft;
    case "clear":
      return draft.entries.length || draft.input.some(Boolean)
        ? recordPrimeWork(draft, emptyPrimeWork()) : { ...draft, checked: false, error: null };
    case "undo": {
      const previous = draft.undo.at(-1);
      if (!previous) return draft;
      const { input, entries } = previous;
      return { ...draft, input, entries, checked: false, error: null, undo: draft.undo.slice(0, -1) };
    }
    default: return draft;
  }
}

export function editLibraryProducts(
  kind: LibraryProductsKind, saved: unknown, action: LibraryProductsAction,
): LibraryProductsDraft {
  const draft = readLibraryProducts(kind, saved);
  if (action.kind === "open") return { ...draft, open: true };
  if (!draft.open) return draft;
  if (action.kind === "close") return { ...draft, open: false };
  if (action.kind === "check") return { ...draft, checked: true, error: null };
  return draft.kind === "bags" ? editBagWork(draft, action) : editPrimeWork(draft, action);
}

export function libraryProductsResult(draft: LibraryProductsDraft): LibraryProductListResult | undefined {
  if (!draft.open || !draft.checked) return undefined;
  return draft.kind === "bags" ? checkLibraryBagList(draft.entries) : checkLibraryPrimeList(draft.entries);
}
