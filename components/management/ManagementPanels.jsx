"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Check, Download, Pencil, PiggyBank, Plus, Target, Trash2, X, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { money } from "../../constants/finance";
import { categoryName } from "../../lib/finance/utils";

const input =
  "min-h-11 w-full rounded-[10px] border border-black/10 bg-growise-bg px-3 py-2 text-[13px] text-growise-ink outline-none transition focus:border-growise-green/60 focus:ring-2 focus:ring-growise-green/10";
const label = "grid gap-1 text-[11px] font-medium text-growise-muted";
const card = "overflow-hidden rounded-2xl border border-black/10 bg-white shadow-growise";
const iconButton =
  "grid h-8 w-8 place-items-center rounded-lg border border-black/10 bg-growise-bg text-growise-soft transition hover:bg-growise-greenLight hover:text-growise-green active:scale-95 shrink-0";
const deleteButton =
  "grid h-8 w-8 place-items-center rounded-lg border border-black/10 bg-growise-bg text-growise-soft transition hover:bg-growise-redLight hover:text-growise-red active:scale-95 shrink-0";

const ITEMS_PER_PAGE = 5;

function PanelSearchHeader({ title, count, searchValue, onSearchChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-[18px] py-[11px] bg-white">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-growise-muted">{title}</span>
        <span className="text-[10px] font-bold bg-black/5 px-2 py-0.5 rounded-full text-growise-soft">
          {count}
        </span>
      </div>
      <div className="flex items-center gap-1.5 rounded-full border border-black/10 bg-growise-bg px-2.5 py-1 transition-focus focus-within:border-growise-green/40">
        <Search size={12} className="text-growise-soft" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search..."
          className="w-28 bg-transparent text-xs text-growise-ink outline-none placeholder-growise-soft"
        />
      </div>
    </div>
  );
}

function PanelPaginationFooter({ currentPage, totalPages, totalItems, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-black/10 px-[18px] py-3 bg-growise-bg/30 sm:pr-24">
      <span className="text-[10px] font-medium text-growise-soft">
        Page {currentPage} of {totalPages} ({totalItems} items)
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="grid h-7 w-7 place-items-center rounded-md border border-black/5 bg-white text-growise-muted transition enabled:hover:bg-growise-bg disabled:opacity-40"
        >
          <ChevronLeft size={14} />
        </button>
        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="grid h-7 w-7 place-items-center rounded-md border border-black/5 bg-white text-growise-muted transition enabled:hover:bg-growise-bg disabled:opacity-40"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

function FormShell({ title, children }) {
  return (
    <section className={card}>
      <div className="border-b border-black/10 px-[18px] py-[13px] text-xs font-semibold text-growise-muted">{title}</div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function ExportRange({ title, onExport }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  return (
    <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
      <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className={`${input} max-w-[150px] !min-h-9 !py-1 text-xs`} title="Export from date" />
      <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className={`${input} max-w-[150px] !min-h-9 !py-1 text-xs`} title="Export to date" />
      <button
        type="button"
        onClick={() => onExport?.({ title, from, to, rangeLabel: "Selected report range" })}
        className="inline-flex min-h-9 items-center gap-2 rounded-full border border-black/10 bg-white px-3 text-xs font-bold text-growise-muted transition hover:bg-growise-greenLight hover:text-growise-green"
      >
        <Download size={13} /> Export PDF
      </button>
    </div>
  );
}

function EmptyFinanceState({ icon: Icon, title, text }) {
  return (
    <div className="grid min-h-[280px] place-items-center rounded-2xl border border-dashed border-black/15 bg-white px-4 py-12 text-center shadow-growise sm:px-6">
      <div className="max-w-xs sm:max-w-sm">
        <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-growise-greenLight text-growise-green">
          <Icon size={20} />
        </div>
        <div className="mb-1 text-base font-semibold text-growise-ink">{title}</div>
        <p className="text-[13px] leading-6 text-growise-soft">{text}</p>
      </div>
    </div>
  );
}

function RowActions({ onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-2 shrink-0 max-sm:w-full max-sm:justify-end">
      <button type="button" title="Edit" onClick={onEdit} className={iconButton}>
        <Pencil size={13} />
      </button>
      <button type="button" title="Delete" onClick={onDelete} className={deleteButton}>
        <Trash2 size={13} />
      </button>
    </div>
  );
}

function SaveCancel({ onSave, onCancel }) {
  return (
    <div className="flex items-center gap-2 max-sm:w-full max-sm:justify-end max-sm:mt-2">
      <button type="button" title="Save" onClick={onSave} className="grid h-8 w-8 place-items-center rounded-lg border-0 bg-growise-green text-white active:scale-95 shrink-0">
        <Check size={13} />
      </button>
      <button type="button" title="Cancel" onClick={onCancel} className={iconButton}>
        <X size={13} />
      </button>
    </div>
  );
}

export function BudgetsPanel({ form, setForm, addBudget, budgetRows, categories, updateBudget, deleteBudget }) {
  const expenseCategories = useMemo(() => categories.filter((item) => item.type === "expense"), [categories]);
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState({ category: "", limit: "" });
  
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredBudgets = useMemo(() => {
    return budgetRows.filter(b => b.name?.toLowerCase().includes(search.toLowerCase()));
  }, [budgetRows, search]);

  const totalPages = Math.ceil(filteredBudgets.length / ITEMS_PER_PAGE) || 1;
  const paginatedBudgets = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredBudgets.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredBudgets, page]);

  return (
    <div className="min-h-full bg-growise-bg p-4 font-sans text-growise-ink sm:p-6 lg:p-7">
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <FormShell title="Add budget">
          <form onSubmit={addBudget} className="grid gap-3">
            <label className={label}>
              Category
              <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className={input}>
                <option value="">Choose category</option>
                {expenseCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className={label}>
              Monthly limit
              <input value={form.limit} onChange={(event) => setForm({ ...form, limit: event.target.value })} type="number" min="0" placeholder="0.00" className={input} />
            </label>
            <button type="submit" className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-growise-green px-4 text-[13px] font-medium text-white active:scale-[0.99] transition-transform">
              <Plus size={15} /> Add budget
            </button>
          </form>
        </FormShell>

        {budgetRows.length ? (
          <div className="flex flex-col gap-3">
            <div className={card}>
              <PanelSearchHeader 
                title="Budgets Overview" 
                count={filteredBudgets.length} 
                searchValue={search} 
                onSearchChange={(val) => { setSearch(val); setPage(1); }} 
              />
              
              {paginatedBudgets.length ? (
                <div className="divide-y divide-black/10 bg-white">
                  {paginatedBudgets.map((budget) => {
                    const pct = Math.min(100, (Number(budget.spent) / Number(budget.limit || 1)) * 100);
                    const tone = pct >= 90 ? "bg-growise-red text-growise-red bg-opacity-10" : pct >= 70 ? "bg-growise-amber text-growise-amber bg-opacity-10" : "bg-growise-greenLight text-growise-green";
                    const bar = pct >= 90 ? "bg-growise-red" : pct >= 70 ? "bg-growise-amber" : "bg-growise-green";
                    const editing = editId === budget.id;
                    return (
                      <article key={budget.id} className="p-[16px] sm:p-[18px]">
                        {editing ? (
                          <div className="grid gap-3 sm:grid-cols-3 items-end">
                            <label className={label}>
                              Category
                              <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className={input}>
                                {expenseCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                              </select>
                            </label>
                            <label className={label}>
                              Monthly limit
                              <input value={draft.limit} onChange={(event) => setDraft({ ...draft, limit: event.target.value })} type="number" className={input} />
                            </label>
                            <SaveCancel
                              onSave={() => { updateBudget(budget.id, { category: draft.category, limit: Number(draft.limit) || 0 }); setEditId(null); }}
                              onCancel={() => setEditId(null)}
                            />
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
                            <div className="min-w-0 flex-1 grid gap-2 sm:grid-cols-[180px_1fr] sm:items-center">
                              <div>
                                <div className="truncate text-[13px] font-semibold text-growise-ink">{budget.name}</div>
                                <div className="mt-0.5 text-[11px] text-growise-soft truncate">{money.format(budget.spent)} spent</div>
                              </div>
                              
                              <div className="flex flex-col gap-1.5 min-w-0 sm:px-4">
                                <div className="flex items-center justify-between text-[11px] text-growise-soft gap-2">
                                  <span className="truncate">Progress</span>
                                  <span className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${tone}`}>{pct.toFixed(0)}%</span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-[#F0F1EC]">
                                  <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                                </div>
                                <div className="flex justify-between text-[10px] text-growise-soft/80 gap-2">
                                  <span>Limit: <strong>{money.format(budget.limit)}</strong></span>
                                </div>
                              </div>
                            </div>
                            
                            <RowActions
                              onEdit={() => { setDraft({ category: budget.category, limit: String(budget.limit ?? "") }); setEditId(budget.id); }}
                              onDelete={() => deleteBudget(budget.id)}
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-growise-soft bg-white">No budgets match your query.</div>
              )}
              
              <PanelPaginationFooter currentPage={page} totalPages={totalPages} totalItems={filteredBudgets.length} onPageChange={setPage} />
            </div>
          </div>
        ) : (
          <EmptyFinanceState icon={Target} title="No budgets yet" text="Add a category budget manually, then track spend against it as transactions arrive." />
        )}
      </div>
    </div>
  );
}

export function SavingsPanel({ form, setForm, addSavings, savings, updateSavings, deleteSavings, exportPdf }) {
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState({ title: "", target: "", saved: "", deadline: "" });

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredSavings = useMemo(() => {
    return savings.filter(s => s.title?.toLowerCase().includes(search.toLowerCase()));
  }, [savings, search]);

  const totalPages = Math.ceil(filteredSavings.length / ITEMS_PER_PAGE) || 1;
  const paginatedSavings = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredSavings.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredSavings, page]);

  return (
    <div className="min-h-full bg-growise-bg p-4 font-sans text-growise-ink sm:p-6 lg:p-7">
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <FormShell title="Add savings goal">
          <form onSubmit={addSavings} className="grid gap-3">
            <label className={label}>Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Vacation, laptop, emergency fund" className={input} /></label>
            <label className={label}>Target<input value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value })} type="number" min="0" placeholder="0.00" className={input} /></label>
            <label className={label}>Saved so far<input value={form.saved} onChange={(event) => setForm({ ...form, saved: event.target.value })} type="number" min="0" placeholder="0.00" className={input} /></label>
            <label className={label}>Deadline<input value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} type="date" className={input} /></label>
            <button type="submit" className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-growise-green px-4 text-[13px] font-medium text-white active:scale-[0.99] transition-transform">
              <Plus size={15} /> Add savings goal
            </button>
          </form>
        </FormShell>

        {savings.length ? (
          <div className="flex flex-col gap-3">
            <ExportRange title="GroWise Savings Analysis" onExport={exportPdf} />
            <div className={card}>
              <PanelSearchHeader 
                title="Savings Goals" 
                count={filteredSavings.length} 
                searchValue={search} 
                onSearchChange={(val) => { setSearch(val); setPage(1); }} 
              />
              
              {paginatedSavings.length ? (
                <div className="divide-y divide-black/10 bg-white">
                  {paginatedSavings.map((goal) => {
                    const pct = Math.min(100, (Number(goal.saved) / Number(goal.target || 1)) * 100);
                    const editing = editId === goal.id;
                    return (
                      <article key={goal.id} className="p-[16px] sm:p-[18px]">
                        {editing ? (
                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end">
                            <label className={label}>Title<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className={input} /></label>
                            <label className={label}>Target<input value={draft.target} onChange={(event) => setDraft({ ...draft, target: event.target.value })} type="number" className={input} /></label>
                            <label className={label}>Saved<input value={draft.saved} onChange={(event) => setDraft({ ...draft, saved: event.target.value })} type="number" className={input} /></label>
                            <label className={label}>Deadline<input value={draft.deadline} onChange={(event) => setDraft({ ...draft, deadline: event.target.value })} type="date" className={input} /></label>
                            <div className="sm:col-span-2 lg:col-span-4 mt-1">
                              <SaveCancel
                                onSave={() => {
                                  updateSavings(goal.id, { title: draft.title, target: Number(draft.target) || 0, saved: Number(draft.saved) || 0, deadline: draft.deadline });
                                  setEditId(null);
                                }}
                                onCancel={() => setEditId(null)}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
                            <div className="min-w-0 flex-1 grid gap-2 sm:grid-cols-[180px_1fr] sm:items-center">
                              <div>
                                <div className="truncate text-[13px] font-semibold text-growise-ink">{goal.title}</div>
                                <div className="mt-0.5 text-[10px] text-growise-soft truncate">Target date: {goal.deadline || "Not set"}</div>
                              </div>
                              
                              <div className="flex flex-col gap-1.5 min-w-0 sm:px-4">
                                <div className="flex items-center justify-between text-[11px] gap-2">
                                  <span className="text-growise-soft truncate">Saved <strong className="text-growise-green">{money.format(goal.saved)}</strong></span>
                                  <span className="inline-block rounded-full bg-growise-greenLight px-2 py-0.2 text-[10px] font-bold text-growise-green">{pct.toFixed(0)}% complete</span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-[#F0F1EC]">
                                  <div className="h-full rounded-full bg-growise-green" style={{ width: `${pct}%` }} />
                                </div>
                                <div className="text-[10px] text-growise-soft/80">
                                  Goal: <strong>{money.format(goal.target)}</strong>
                                </div>
                              </div>
                            </div>
                            
                            <RowActions
                              onEdit={() => { setDraft({ title: goal.title, target: String(goal.target ?? ""), saved: String(goal.saved ?? ""), deadline: goal.deadline || "" }); setEditId(goal.id); }}
                              onDelete={() => deleteSavings(goal.id)}
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-growise-soft bg-white">No savings goals match your query.</div>
              )}

              <PanelPaginationFooter currentPage={page} totalPages={totalPages} totalItems={filteredSavings.length} onPageChange={setPage} />
            </div>
          </div>
        ) : (
          <EmptyFinanceState icon={PiggyBank} title="No savings goals yet" text="Create a goal manually and update saved amounts whenever you make progress." />
        )}
      </div>
    </div>
  );
}

export function RecurringPanel({ form, setForm, addRecurring, recurring, categories, updateRecurring, deleteRecurring, exportPdf }) {
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState({ title: "", amount: "", type: "expense", category: "", cadence: "Monthly", nextDate: "" });

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const categoriesFor = (type) => categories.filter((item) => item.type === type);

  const filteredRecurring = useMemo(() => {
    return recurring.filter(r => r.title?.toLowerCase().includes(search.toLowerCase()));
  }, [recurring, search]);

  const totalPages = Math.ceil(filteredRecurring.length / ITEMS_PER_PAGE) || 1;
  const paginatedRecurring = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredRecurring.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredRecurring, page]);

  return (
    <div className="min-h-full bg-growise-bg p-4 font-sans text-growise-ink sm:p-6 lg:p-7">
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <FormShell title="Add recurring item">
          <form onSubmit={addRecurring} className="grid gap-3">
            <label className={label}>Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Rent, salary, internet" className={input} /></label>
            <label className={label}>Amount<input value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} type="number" min="0" placeholder="0.00" className={input} /></label>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <label className={label}>
                Type
                <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value, category: categoriesFor(event.target.value)[0]?.id || "" })} className={input}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </label>
              <label className={label}>
                Category
                <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className={input}>
                  <option value="">Choose</option>
                  {categoriesFor(form.type).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            </div>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <label className={label}>
                Cadence
                <select value={form.cadence} onChange={(event) => setForm({ ...form, cadence: event.target.value })} className={input}>
                  <option>Weekly</option>
                  <option>Monthly</option>
                  <option>Quarterly</option>
                  <option>Yearly</option>
                </select>
              </label>
              <label className={label}>Next date<input value={form.nextDate} onChange={(event) => setForm({ ...form, nextDate: event.target.value })} type="date" className={input} /></label>
            </div>
            <button type="submit" className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-growise-green px-4 text-[13px] font-medium text-white active:scale-[0.99] transition-transform">
              <Plus size={15} /> Add recurring
            </button>
          </form>
        </FormShell>

        {recurring.length ? (
          <div className="flex flex-col gap-3">
            <ExportRange title="GroWise Recurring Analysis" onExport={exportPdf} />
            <div className={card}>
              <PanelSearchHeader 
                title="Recurring transactions" 
                count={filteredRecurring.length} 
                searchValue={search} 
                onSearchChange={(val) => { setSearch(val); setPage(1); }} 
              />
              
              {paginatedRecurring.length ? (
                <div className="divide-y divide-black/10 bg-white">
                  {paginatedRecurring.map((item) => {
                    const editing = editId === item.id;
                    return (
                      <div key={item.id} className="p-[14px] sm:p-[18px]">
                        {editing ? (
                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 items-end">
                            <label className={label}>Title<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className={input} /></label>
                            <label className={label}>Amount<input value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} type="number" className={input} /></label>
                            <label className={label}>
                              Type
                              <select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value, category: categoriesFor(event.target.value)[0]?.id || "" })} className={input}>
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                              </select>
                            </label>
                            <label className={label}>
                              Category
                              <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className={input}>
                                {categoriesFor(draft.type).map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                              </select>
                            </label>
                            <label className={label}>Next date<input value={draft.nextDate} onChange={(event) => setDraft({ ...draft, nextDate: event.target.value })} type="date" className={input} /></label>
                            <div className="sm:col-span-2 lg:col-span-3 xl:col-span-5 mt-2">
                              <SaveCancel
                                onSave={() => {
                                  updateRecurring(item.id, { ...draft, amount: Number(draft.amount) || 0 });
                                  setEditId(null);
                                }}
                                onCancel={() => setEditId(null)}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-growise-greenLight text-growise-green">
                                <CalendarClock size={15} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-semibold text-growise-ink">{item.title}</div>
                                <div className="mt-0.5 text-[10px] text-growise-soft break-words sm:truncate">
                                  {item.cadence} • {categoryName(categories, item.category)} • next on {item.nextDate}
                                </div>
                              </div>
                            </div>
                            <div className="flex sm:flex-row items-center justify-between sm:justify-end gap-4 max-sm:border-t max-sm:border-black/[0.04] max-sm:pt-2">
                              <div className={`text-[13px] font-bold shrink-0 ${item.type === "income" ? "text-growise-green" : "text-growise-red"}`}>
                                {item.type === "income" ? "+" : "-"}{money.format(item.amount)}
                              </div>
                              <RowActions
                                onEdit={() => { setDraft({ ...item, amount: String(item.amount ?? "") }); setEditId(item.id); }}
                                onDelete={() => deleteRecurring(item.id)}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-growise-soft">No recurring payments match your query.</div>
              )}

              <PanelPaginationFooter currentPage={page} totalPages={totalPages} totalItems={filteredRecurring.length} onPageChange={setPage} />
            </div>
          </div>
        ) : (
          <EmptyFinanceState icon={CalendarClock} title="No recurring payments" text="Add subscriptions, rent, salary, or retainers manually so upcoming cashflow stays visible." />
        )}
      </div>
    </div>
  );
}


