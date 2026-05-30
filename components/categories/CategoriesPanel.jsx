"use client";

import { useState } from "react";
import { Plus, Tag, ArrowUpRight, ArrowDownLeft, Search, ChevronLeft, ChevronRight } from "lucide-react";

const inputClass =
  "min-h-11 w-full rounded-[10px] border border-black/10 bg-[#F7F8F4] px-3 py-2 text-[13px] text-[#18191A] outline-none transition focus:border-growise-green/60 focus:ring-2 focus:ring-growise-green/10";
const labelClass = "grid gap-1 text-[11px] font-medium text-[#52534E]";

const ITEMS_PER_PAGE = 5;

export function CategoriesPanel({ form, setForm, addCategory, categories, updateCategory, deleteCategory }) {
  const [expenseSearch, setExpenseSearch] = useState("");
  const [incomeSearch, setIncomeSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingDraft, setEditingDraft] = useState(null);

  const [expensePage, setExpensePage] = useState(1);
  const [incomePage, setIncomePage] = useState(1);

  const allExpenseCategories = categories.filter(c => c.type === "expense");
  const allIncomeCategories = categories.filter(c => c.type === "income");

  const filteredExpenses = allExpenseCategories.filter(c =>
    c.name.toLowerCase().includes(expenseSearch.toLowerCase())
  );
  const filteredIncomes = allIncomeCategories.filter(c =>
    c.name.toLowerCase().includes(incomeSearch.toLowerCase())
  );

  const totalExpensePages = Math.ceil(filteredExpenses.length / ITEMS_PER_PAGE) || 1;
  const totalIncomePages = Math.ceil(filteredIncomes.length / ITEMS_PER_PAGE) || 1;

  const paginatedExpenses = filteredExpenses.slice(
    (expensePage - 1) * ITEMS_PER_PAGE,
    expensePage * ITEMS_PER_PAGE
  );
  const paginatedIncomes = filteredIncomes.slice(
    (incomePage - 1) * ITEMS_PER_PAGE,
    incomePage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-full bg-[#F7F8F4] p-4 pb-24 font-sans text-[#18191A] sm:p-6 sm:pb-24 lg:p-7 lg:pb-28">
      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <h2 className="mb-4 text-sm font-bold text-[#18191A]">Add category</h2>
          <form className="grid gap-4" onSubmit={addCategory}>
            
            <label className={labelClass}>
              Category name
              <input 
                value={form.name} 
                onChange={(event) => setForm({ ...form, name: event.target.value })} 
                placeholder="e.g., Groceries, Rent, Freelance" 
                className={inputClass} 
              />
            </label>

            <label className={labelClass}>
              Type
              <select 
                value={form.type} 
                onChange={(event) => setForm({ ...form, type: event.target.value })}
                className={`${inputClass} cursor-pointer appearance-none bg-[length:10px_auto] bg-[right_14px_center] bg-no-repeat pr-10`}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>

            <label className={labelClass}>
              Theme color
              <div className="flex gap-2 items-center">
                <div className="relative w-11 h-11 rounded-[10px] border border-black/10 overflow-hidden shrink-0 bg-white">
                  <input 
                    value={form.color || "#3B6D11"} 
                    onChange={(event) => setForm({ ...form, color: event.target.value })} 
                    type="color" 
                    className="absolute inset-0 w-[200%] h-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer"
                  />
                </div>
                <input
                  value={form.color || "#3B6D11"}
                  onChange={(event) => setForm({ ...form, color: event.target.value })}
                  type="text"
                  placeholder="#3B6D11"
                  maxLength={7}
                  className={`${inputClass} font-mono uppercase`}
                />
              </div>
            </label>

            <button 
              type="submit" 
              className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-growise-green px-4 text-[13px] font-semibold text-white transition-all hover:bg-[#325c0e] active:scale-[0.99]"
            >
              <Plus size={15} /> Add category
            </button>
          </form>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          
          <div className="flex flex-col rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden min-h-[420px]">
            <div className="p-4 border-b border-black/5 bg-[#FCEBEB]/20 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-[#FCEBEB] text-[#A32D2D]"><ArrowUpRight size={14} /></span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#c02c2c]">Expense Categories</h2>
                <span className="ml-auto text-xs font-bold text-[#52534E] bg-black/5 px-2 py-0.5 rounded-full">
                  {filteredExpenses.length}
                </span>
              </div>
              
              <div className="flex items-center gap-2 rounded-lg border border-black/10 bg-[#F7F8F4] px-2.5 py-1.5 focus-within:border-[#A32D2D]/30 transition">
                <Search size={13} className="text-[#9A9B94]" />
                <input 
                  type="text"
                  value={expenseSearch}
                  onChange={(e) => { setExpenseSearch(e.target.value); setExpensePage(1); }}
                  placeholder="Search expenses..."
                  className="w-full bg-transparent text-xs text-[#18191A] outline-none placeholder-[#9A9B94]"
                />
              </div>
            </div>
            
            <div className="divide-y divide-black/5 flex-1 overflow-y-auto">
              {paginatedExpenses.length ? paginatedExpenses.map((item) => (
                editingId === item.id ? (
                  <div key={item.id} className="flex flex-wrap items-end gap-3 border-b border-[#C0DD97] bg-[#EAF3DE] p-3.5">
                    <input value={editingDraft?.name || ""} onChange={e => setEditingDraft(d => ({ ...d, name: e.target.value }))} className={`${inputClass} !bg-white md:w-36 flex-1 min-w-[120px]`} />
                    <div className="relative w-28">
                      <select value={editingDraft?.type || "expense"} onChange={e => setEditingDraft(d => ({ ...d, type: e.target.value }))} className={`${inputClass} !bg-white`}> 
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                    </div>
                    <div className="relative w-36">
                      <input type="color" value={editingDraft?.color || "#3B6D11"} onChange={e => setEditingDraft(d => ({ ...d, color: e.target.value }))} className="h-10 w-10 rounded-md" />
                    </div>
                    <div className="flex gap-2 ml-auto">
                      <button onClick={() => { updateCategory && updateCategory(item.id, editingDraft); setEditingId(null); setEditingDraft(null); }} className="flex h-9 items-center px-3 rounded-xl bg-growise-green text-white">Save</button>
                      <button onClick={() => { setEditingId(null); setEditingDraft(null); }} className="flex h-9 items-center px-3 rounded-xl border">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div key={item.id} className="flex items-center gap-3 p-3.5 transition-colors hover:bg-[#F7F8F4]/50">
                    <div className="h-3 w-3 rounded-full text-white flex items-center justify-center shrink-0" style={{ backgroundColor: item.color || "#A32D2D" }}>
                    </div>
                    <span className="truncate text-sm font-semibold text-[#18191A]">{item.name}</span>
                    <div className="ml-auto flex gap-2">
                      <button onClick={() => { setEditingId(item.id); setEditingDraft({ name: item.name, type: item.type, color: item.color }); }} className="text-xs px-2 py-1 rounded bg-[#F7F8F4]">Edit</button>
                      <button onClick={() => deleteCategory && deleteCategory(item.id)} className="text-xs px-2 py-1 rounded bg-[#FCEBEB] text-[#A32D2D]">Delete</button>
                    </div>
                  </div>
                )
              )) : (
                <p className="text-xs text-[#9A9B94] p-8 text-center mt-6">No matching expenses found.</p>
              )}
            </div>

            {filteredExpenses.length > ITEMS_PER_PAGE && (
              <div className="flex items-center justify-between border-t border-black/5 px-4 py-3 bg-[#F7F8F4]/30">
                <span className="text-[11px] font-medium text-[#52534E]">
                  Page {expensePage} of {totalExpensePages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={expensePage === 1}
                    onClick={() => setExpensePage(prev => prev - 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-black/5 bg-white text-[#52534E] transition enabled:hover:bg-[#F7F8F4] disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    disabled={expensePage === totalExpensePages}
                    onClick={() => setExpensePage(prev => prev + 1)} 
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-black/5 bg-white text-[#52534E] transition enabled:hover:bg-[#F7F8F4] disabled:opacity-40"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden min-h-[420px]">
            <div className="p-4 border-b border-black/5 bg-[#FCEBEB]/20 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-[#EAF3DE] text-[#5ba91a]"><ArrowDownLeft size={14} /></span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#5ba91a]">Income Categories</h2>
                <span className="ml-auto text-xs font-bold text-[#52534E] bg-black/5 px-2 py-0.5 rounded-full">
                  {filteredIncomes.length}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-black/10 bg-[#F7F8F4] px-2.5 py-1.5 focus-within:border-growise-green/30 transition">
                <Search size={13} className="text-[#9A9B94]" />
                <input 
                  type="text"
                  value={incomeSearch}
                  onChange={(e) => { setIncomeSearch(e.target.value); setIncomePage(1); }}
                  placeholder="Search income..."
                  className="w-full bg-transparent text-xs text-[#18191A] outline-none placeholder-[#9A9B94]"
                />
              </div>
            </div>
            
            <div className="divide-y divide-black/5 flex-1 overflow-y-auto">
              {paginatedIncomes.length ? paginatedIncomes.map((item) => (
                editingId === item.id ? (
                  <div key={item.id} className="flex flex-wrap items-end gap-3 border-b border-[#C0DD97] bg-[#EAF3DE] p-3.5">
                    <input value={editingDraft?.name || ""} onChange={e => setEditingDraft(d => ({ ...d, name: e.target.value }))} className={`${inputClass} !bg-white md:w-36 flex-1 min-w-[120px]`} />
                    <div className="relative w-28">
                      <select value={editingDraft?.type || "income"} onChange={e => setEditingDraft(d => ({ ...d, type: e.target.value }))} className={`${inputClass} !bg-white`}> 
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                    </div>
                    <div className="relative w-36">
                      <input type="color" value={editingDraft?.color || "#3B6D11"} onChange={e => setEditingDraft(d => ({ ...d, color: e.target.value }))} className="h-10 w-10 rounded-md" />
                    </div>
                    <div className="flex gap-2 ml-auto">
                      <button onClick={() => { updateCategory && updateCategory(item.id, editingDraft); setEditingId(null); setEditingDraft(null); }} className="flex h-9 items-center px-3 rounded-xl bg-growise-green text-white">Save</button>
                      <button onClick={() => { setEditingId(null); setEditingDraft(null); }} className="flex h-9 items-center px-3 rounded-xl border">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div key={item.id} className="flex items-center gap-3 p-3.5 transition-colors hover:bg-[#F7F8F4]/50">
                    <div className=" w-3 h-3 rounded-full text-white flex items-center justify-center shrink-0" style={{ backgroundColor: item.color || "#3B6D11" }}>
                    </div>
                    <span className="truncate text-sm font-semibold text-[#18191A]">{item.name}</span>
                    <div className="ml-auto flex gap-2">
                      <button onClick={() => { setEditingId(item.id); setEditingDraft({ name: item.name, type: item.type, color: item.color }); }} className="text-xs px-2 py-1 rounded bg-[#F7F8F4]">Edit</button>
                      <button onClick={() => deleteCategory && deleteCategory(item.id)} className="text-xs px-2 py-1 rounded bg-[#FCEBEB] text-[#A32D2D]">Delete</button>
                    </div>
                  </div>
                )
              )) : (
                <p className="text-xs text-[#9A9B94] p-8 text-center mt-6">No matching income found.</p>
              )}
            </div>

            {filteredIncomes.length > ITEMS_PER_PAGE && (
              <div className="flex items-center justify-between border-t border-black/5 px-4 py-3 bg-[#F7F8F4]/30">
                <span className="text-[11px] font-medium text-[#52534E]">
                  Page {incomePage} of {totalIncomePages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={incomePage === 1}
                    onClick={() => setIncomePage(prev => prev - 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-black/5 bg-white text-[#52534E] transition enabled:hover:bg-[#F7F8F4] disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    disabled={incomePage === totalIncomePages}
                    onClick={() => setIncomePage(prev => prev + 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-black/5 bg-white text-[#52534E] transition enabled:hover:bg-[#F7F8F4] disabled:opacity-40"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
        
      </div>
    </div>
  );
}