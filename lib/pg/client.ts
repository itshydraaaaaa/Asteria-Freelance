/**
 * Postgres client with the slice of the supabase-js query API this app uses.
 *
 * The data layer (lib/db.ts, lib/ledger.ts, …) was written against
 * supabase-js. Rather than rewrite ~2,000 lines of queries, this module
 * answers the same calls — from().select().eq().order().single(), insert,
 * update, upsert, delete, rpc and the handful of embedded relations — with
 * parameterised SQL over a direct Postgres connection (Neon in production).
 *
 * Every value goes through a bind parameter; identifiers are quoted and must
 * match /^[A-Za-z_][A-Za-z0-9_]*$/, so nothing from a request is ever spliced
 * into SQL text.
 */
import postgres from 'postgres'

type Row = Record<string, any>
type Result = { data: any; error: { message: string; code?: string } | null; count?: number | null }

// ─── Connection ──────────────────────────────────────────────────────────────

export function databaseUrl(): string | null {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    null
  )
}

export function hasPostgres(): boolean {
  return !!databaseUrl() && process.env.NODE_ENV !== 'test'
}

let sqlSingleton: ReturnType<typeof postgres> | null = null
export function sql() {
  if (sqlSingleton) return sqlSingleton
  const url = databaseUrl()
  if (!url) throw new Error('DATABASE_URL is not set')
  const local = /localhost|127\.0\.0\.1/.test(url)
  sqlSingleton = postgres(url, {
    prepare: false,          // required behind Neon's pgbouncer pooler
    max: local ? 5 : 3,      // serverless: keep each instance's pool small
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: local ? false : 'require',
    // Return NUMERIC as JS numbers (money columns are numeric(12,2)).
    types: { numeric: { to: 1700, from: [1700], serialize: (x: any) => String(x), parse: (x: string) => Number(x) } } as any,
    onnotice: () => {},
  })
  return sqlSingleton
}

const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/
function q(ident: string): string {
  if (!IDENT.test(ident)) throw new Error(`Invalid identifier: ${ident}`)
  return `"${ident}"`
}

/** Plain objects become JSON text; Postgres casts it on insert into jsonb. */
function bindValue(v: any): any {
  if (v === undefined) return null
  if (v instanceof Date || Buffer.isBuffer(v)) return v
  if (Array.isArray(v)) return v
  if (v !== null && typeof v === 'object') return JSON.stringify(v)
  return v
}

// ─── Embedded relations (the shapes this app's selects use) ─────────────────

// Parent table -> child table -> foreign key on the child (one-to-many).
const ONE_TO_MANY: Record<string, Record<string, string>> = {
  Order: { Milestone: 'orderId', Review: 'orderId' },
  Job: { Proposal: 'jobId' },
  Gig: { Review: 'gigId' },
  Conversation: { Message: 'conversationId' },
}

type SelectItem =
  | { kind: 'all' }
  | { kind: 'col'; name: string }
  | { kind: 'embed'; alias: string; table: string; fk?: string; cols: string }

function splitTopLevel(s: string): string[] {
  const out: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue }
    cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

function parseSelect(cols: string): SelectItem[] {
  return splitTopLevel(cols || '*').map(part => {
    if (part === '*') return { kind: 'all' } as const
    const m = part.match(/^(?:([A-Za-z_][A-Za-z0-9_]*):)?([A-Za-z_][A-Za-z0-9_]*)(?:!([A-Za-z_][A-Za-z0-9_]*))?\(([\s\S]*)\)$/)
    if (m) {
      const [, alias, table, fk, inner] = m
      return { kind: 'embed', alias: alias || table, table, fk, cols: inner.trim() || '*' } as const
    }
    return { kind: 'col', name: part } as const
  })
}

function embedColumnList(cols: string): string {
  const parts = splitTopLevel(cols)
  if (parts.length === 1 && parts[0] === '*') return 't2.*'
  return parts.map(c => `t2.${q(c)}`).join(', ')
}

function selectListSql(table: string, items: SelectItem[]): string {
  const parts: string[] = []
  for (const it of items) {
    if (it.kind === 'all') parts.push('t.*')
    else if (it.kind === 'col') parts.push(`t.${q(it.name)}`)
    else {
      const childFk = ONE_TO_MANY[table]?.[it.table]
      if (!it.fk && childFk) {
        parts.push(
          `(select coalesce(json_agg(x), '[]'::json) from (select ${embedColumnList(it.cols)} from ${q(it.table)} t2 where t2.${q(childFk)} = t.id) x) as ${q(it.alias)}`,
        )
      } else {
        const fk = it.fk || `${it.table.charAt(0).toLowerCase()}${it.table.slice(1)}Id`
        parts.push(
          `(select row_to_json(x) from (select ${embedColumnList(it.cols)} from ${q(it.table)} t2 where t2.id = t.${q(fk)} limit 1) x) as ${q(it.alias)}`,
        )
      }
    }
  }
  return parts.join(', ') || 't.*'
}

// ─── Filters ────────────────────────────────────────────────────────────────

type Filter = { text: (p: Params) => string }
class Params {
  values: any[] = []
  add(v: any) { this.values.push(bindValue(v)); return `$${this.values.length}` }
}

function opSql(col: string, op: string, val: any, p: Params): string {
  const c = `t.${q(col)}`
  switch (op) {
    case 'eq': return val === null ? `${c} is null` : `${c} = ${p.add(val)}`
    case 'neq': return val === null ? `${c} is not null` : `${c} <> ${p.add(val)}`
    case 'gt': return `${c} > ${p.add(val)}`
    case 'gte': return `${c} >= ${p.add(val)}`
    case 'lt': return `${c} < ${p.add(val)}`
    case 'lte': return `${c} <= ${p.add(val)}`
    case 'like': return `${c} like ${p.add(val)}`
    case 'ilike': return `${c} ilike ${p.add(val)}`
    case 'is': return val === null ? `${c} is null` : `${c} is ${val ? 'true' : 'false'}`
    case 'in': return `${c} = any(${p.add(Array.isArray(val) ? val : [val])})`
    case 'contains': return `${c} @> ${p.add(val)}`
    default: throw new Error(`Unsupported filter operator: ${op}`)
  }
}

/** PostgREST `or` syntax: "a.eq.1,b.eq.2" and "and(a.eq.1,b.eq.2),and(…)". */
function parseOr(expr: string, p: Params): string {
  const term = (t: string): string => {
    const andM = t.match(/^and\(([\s\S]*)\)$/)
    if (andM) return '(' + splitTopLevel(andM[1]).map(term).join(' and ') + ')'
    const m = t.match(/^([A-Za-z_][A-Za-z0-9_]*)\.(eq|neq|gt|gte|lt|lte|like|ilike|is)\.([\s\S]*)$/)
    if (!m) throw new Error(`Unsupported or() term: ${t}`)
    const [, col, op, raw] = m
    const val = op === 'is' && raw === 'null' ? null : raw
    return opSql(col, op, val, p)
  }
  return '(' + splitTopLevel(expr).map(term).join(' or ') + ')'
}

// ─── Query builder ──────────────────────────────────────────────────────────

type Mode = 'select' | 'insert' | 'update' | 'upsert' | 'delete'

class Query implements PromiseLike<Result> {
  private mode: Mode = 'select'
  private columns = '*'
  private countMode: 'exact' | null = null
  private head = false
  private filters: Filter[] = []
  private orders: { col: string; asc: boolean; nullsFirst?: boolean }[] = []
  private limitN: number | null = null
  private offsetN: number | null = null
  private payload: Row | Row[] | null = null
  private onConflict = 'id'
  private ignoreDuplicates = false
  private returning = false
  private cardinality: 'many' | 'single' | 'maybe' = 'many'

  constructor(private table: string) { q(table) }

  select(cols = '*', opts?: { count?: 'exact' | 'planned' | 'estimated'; head?: boolean }) {
    this.columns = cols
    if (this.mode !== 'select') this.returning = true
    if (opts?.count) this.countMode = 'exact'
    if (opts?.head) this.head = true
    return this
  }
  insert(rows: Row | Row[]) { this.mode = 'insert'; this.payload = rows; return this }
  update(values: Row) { this.mode = 'update'; this.payload = values; return this }
  upsert(rows: Row | Row[], opts?: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.mode = 'upsert'; this.payload = rows
    if (opts?.onConflict) this.onConflict = opts.onConflict
    if (opts?.ignoreDuplicates) this.ignoreDuplicates = true
    return this
  }
  delete() { this.mode = 'delete'; return this }

  private add(col: string, op: string, val: any) {
    this.filters.push({ text: p => opSql(col, op, val, p) }); return this
  }
  eq(c: string, v: any) { return this.add(c, 'eq', v) }
  neq(c: string, v: any) { return this.add(c, 'neq', v) }
  gt(c: string, v: any) { return this.add(c, 'gt', v) }
  gte(c: string, v: any) { return this.add(c, 'gte', v) }
  lt(c: string, v: any) { return this.add(c, 'lt', v) }
  lte(c: string, v: any) { return this.add(c, 'lte', v) }
  like(c: string, v: any) { return this.add(c, 'like', v) }
  ilike(c: string, v: any) { return this.add(c, 'ilike', v) }
  is(c: string, v: any) { return this.add(c, 'is', v) }
  in(c: string, v: any[]) { return this.add(c, 'in', v) }
  contains(c: string, v: any) { return this.add(c, 'contains', v) }
  match(obj: Row) { for (const [k, v] of Object.entries(obj)) this.eq(k, v); return this }
  filter(c: string, op: string, v: any) { return this.add(c, op, v) }
  not(c: string, op: string, v: any) {
    this.filters.push({ text: p => `not (${opSql(c, op, v, p)})` }); return this
  }
  or(expr: string) { this.filters.push({ text: p => parseOr(expr, p) }); return this }
  order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({ col, asc: opts?.ascending !== false, nullsFirst: opts?.nullsFirst }); return this
  }
  limit(n: number) { this.limitN = n; return this }
  range(from: number, to: number) { this.offsetN = from; this.limitN = to - from + 1; return this }
  single() { this.cardinality = 'single'; return this }
  maybeSingle() { this.cardinality = 'maybe'; return this }

  private where(p: Params): string {
    if (!this.filters.length) return ''
    return ' where ' + this.filters.map(f => f.text(p)).join(' and ')
  }

  private build(): { text: string; params: any[] } {
    const p = new Params()
    const T = q(this.table)
    const items = parseSelect(this.columns)
    const ret = this.returning || this.cardinality !== 'many'
      ? ` returning ${items.every(i => i.kind !== 'embed') ? selectListSql(this.table, items) : 't.*'}`
      : ' returning t.*'

    if (this.mode === 'select') {
      if (this.head && this.countMode) {
        return { text: `select count(*)::int as count from ${T} t${this.where(p)}`, params: p.values }
      }
      let text = `select ${selectListSql(this.table, items)} from ${T} t${this.where(p)}`
      if (this.orders.length) {
        text += ' order by ' + this.orders
          .map(o => `t.${q(o.col)} ${o.asc ? 'asc' : 'desc'}${o.nullsFirst === undefined ? '' : o.nullsFirst ? ' nulls first' : ' nulls last'}`)
          .join(', ')
      }
      if (this.limitN !== null) text += ` limit ${Math.max(0, Math.floor(this.limitN))}`
      if (this.offsetN !== null) text += ` offset ${Math.max(0, Math.floor(this.offsetN))}`
      return { text, params: p.values }
    }

    if (this.mode === 'delete') {
      return { text: `delete from ${T} t${this.where(p)}${ret}`, params: p.values }
    }

    if (this.mode === 'update') {
      const entries = Object.entries(this.payload as Row).filter(([, v]) => v !== undefined)
      if (!entries.length) throw new Error('update() called with no columns')
      const sets = entries.map(([k, v]) => `${q(k)} = ${p.add(v)}`).join(', ')
      return { text: `update ${T} t set ${sets}${this.where(p)}${ret}`, params: p.values }
    }

    // insert / upsert
    const rows = (Array.isArray(this.payload) ? this.payload : [this.payload]) as Row[]
    if (!rows.length) throw new Error('insert() called with no rows')
    const cols = Array.from(new Set(rows.flatMap(r => Object.keys(r).filter(k => r[k] !== undefined))))
    const values = rows
      .map(r => '(' + cols.map(c => (r[c] === undefined ? 'default' : p.add(r[c]))).join(', ') + ')')
      .join(', ')
    let text = `insert into ${T} as t (${cols.map(q).join(', ')}) values ${values}`
    if (this.mode === 'upsert') {
      const conflict = this.onConflict.split(',').map(s => q(s.trim())).join(', ')
      const updatable = cols.filter(c => !this.onConflict.split(',').map(s => s.trim()).includes(c))
      text += this.ignoreDuplicates || !updatable.length
        ? ` on conflict (${conflict}) do nothing`
        : ` on conflict (${conflict}) do update set ${updatable.map(c => `${q(c)} = excluded.${q(c)}`).join(', ')}`
    }
    return { text: text + ret, params: p.values }
  }

  async execute(): Promise<Result> {
    try {
      const { text, params } = this.build()
      const rows = (await sql().unsafe(text, params)) as unknown as Row[]
      if (this.head && this.countMode) return { data: null, error: null, count: rows[0]?.count ?? 0 }
      const count = this.countMode ? rows.length : null
      if (this.cardinality === 'single') {
        if (rows.length !== 1) {
          return { data: null, error: { message: `Expected 1 row, got ${rows.length}`, code: 'PGRST116' }, count }
        }
        return { data: rows[0], error: null, count }
      }
      if (this.cardinality === 'maybe') {
        if (rows.length > 1) return { data: null, error: { message: 'More than one row', code: 'PGRST116' }, count }
        return { data: rows[0] ?? null, error: null, count }
      }
      return { data: rows.map(r => ({ ...r })), error: null, count }
    } catch (e: any) {
      return { data: null, error: { message: e?.message || String(e), code: e?.code } }
    }
  }

  then<R1 = Result, R2 = never>(
    onfulfilled?: ((value: Result) => R1 | PromiseLike<R1>) | null,
    onrejected?: ((reason: any) => R2 | PromiseLike<R2>) | null,
  ): PromiseLike<R1 | R2> {
    return this.execute().then(onfulfilled, onrejected)
  }
}

// ─── Public client ──────────────────────────────────────────────────────────

async function rpc(fn: string, args: Row = {}): Promise<Result> {
  try {
    const p = new Params()
    const named = Object.entries(args).map(([k, v]) => `${q(k)} => ${p.add(v)}`).join(', ')
    const rows = (await sql().unsafe(`select public.${q(fn)}(${named}) as result`, p.values)) as unknown as Row[]
    return { data: rows[0]?.result ?? null, error: null }
  } catch (e: any) {
    return { data: null, error: { message: e?.message || String(e), code: e?.code } }
  }
}

export function createPgClient() {
  return {
    from: (table: string) => new Query(table),
    rpc,
    // Storage lives in Vercel Blob / Postgres (see app/api/upload). Anything that
    // still reaches for supabase.storage gets a clear error instead of a crash.
    storage: {
      from: () => {
        const err = { data: null, error: { message: 'Supabase storage is not used on this deployment' } }
        return {
          upload: async () => err,
          createSignedUrl: async () => err,
          getPublicUrl: () => ({ data: { publicUrl: '' } }),
          remove: async () => err,
        }
      },
      createBucket: async () => ({ data: null, error: null }),
    },
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      signOut: async () => ({ error: null }),
      admin: { deleteUser: async () => ({ data: null, error: null }) },
    },
  }
}

export type PgClient = ReturnType<typeof createPgClient>
