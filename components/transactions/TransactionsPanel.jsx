"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Trash2, Pencil, Check, X, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { money } from "../../constants/finance";
import { categoryColor, categoryName } from "../../lib/finance/utils";

const inputClass =
  "min-h-11 w-full rounded-[10px] border border-black/10 bg-[#F7F8F4] px-3 py-2 text-[13px] text-[#18191A] outline-none transition focus:border-growise-green/60 focus:ring-2 focus:ring-growise-green/10";
const selectClass = 
  "min-h-11 w-full rounded-[10px] border border-black/10 bg-[#F7F8F4] px-3 py-2 text-[13px] text-[#18191A] outline-none transition focus:border-growise-green/60 focus:ring-2 focus:ring-growise-green/10 cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2352534E%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_auto] bg-[right_14px_center] bg-no-repeat pr-10";
const labelClass = "grid gap-1 text-[11px] font-medium text-[#52534E]";

const ITEMS_PER_PAGE = 6;

function TransactionFormModal({
  open,
  onClose,
  form,
  setForm,
  categories,
  onSubmit,
  onTypeSelection,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
      <div className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-black/10 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
          <h2 className="text-sm font-bold text-[#18191A]">Add transaction</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-[#F7F8F4] text-[#52534E] transition hover:bg-[#EAF3DE] hover:text-growise-green"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4 p-5">
          <label className={labelClass}>
            Title
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Lunch, Salary"
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Amount
            <input
              value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00"
              type="number"
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              Type
              <select
                value={form.type}
                onChange={e => onTypeSelection(e.target.value)}
                className={selectClass}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>

            <label className={labelClass}>
              Category
              <select
                value={form.category || ""}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className={selectClass}
              >
                <option value="" disabled>Select category</option>
                {categories.filter(c => c.type === form.type).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
          </div>

          <label className={labelClass}>
            Date
            <input
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              type="date"
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <div>Note <span className="font-normal text-[#9A9B94]">(optional)</span></div>
            <textarea
              value={form.note}
              onChange={e => setForm({ ...form, note: e.target.value })}
              placeholder="Any extra details..."
              rows={2}
              className={`${inputClass} min-h-[76px] resize-y`}
            />
          </label>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-black/10 bg-[#F7F8F4] px-4 text-[13px] font-semibold text-[#52534E] transition hover:bg-[#EAF3DE]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-growise-green px-4 text-[13px] font-semibold text-white transition-all hover:bg-[#325c0e] active:scale-[0.99]"
            >
              <Plus size={15} /> Add transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditRow({ item, categories, onSave, onCancel }) {
  const [draft, setDraft] = useState({ ...item });
  
  const handleTypeChange = (newType) => {
    setDraft(d => ({ ...d, type: newType, category: "" }));
  };

  return (
    <div className="flex flex-wrap items-end gap-3 border-b border-[#C0DD97] bg-[#EAF3DE] p-3.5">
      <input 
        value={draft.title} 
        onChange={e => setDraft(d => ({ ...d, title: e.target.value }))}
        className={`${inputClass} !bg-white md:w-36 flex-1 min-w-[120px]`} 
        placeholder="Title" 
      />
      <input 
        value={draft.amount} 
        onChange={e => setDraft(d => ({ ...d, amount: e.target.value }))}
        type="number" 
        className={`${inputClass} !bg-white w-24`} 
        placeholder="Amount" 
      />
      <div className="relative w-28">
        <select 
          value={draft.type} 
          onChange={e => handleTypeChange(e.target.value)}
          className={`${selectClass} !bg-white`}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div className="relative w-36">
        <select 
          value={draft.category || ""} 
          onChange={e => setDraft(d => ({ ...d, category: e.target.value }))}
          className={`${selectClass} !bg-white`}
        >
          <option value="" disabled>Select category</option>
          {categories.filter(c => c.type === draft.type).map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <input 
        value={draft.date} 
        onChange={e => setDraft(d => ({ ...d, date: e.target.value }))}
        type="date" 
        className={`${inputClass} !bg-white w-36`} 
      />
      <div className="flex gap-2 shrink-0 ml-auto md:ml-0">
        <button 
          onClick={() => onSave(draft)} 
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-growise-green text-white transition hover:bg-[#325c0e] active:scale-95"
        >
          <Check size={16} />
        </button>
        <button 
          onClick={onCancel} 
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/10 bg-white text-[#52534E] transition hover:bg-[#F7F8F4] active:scale-95"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export function TransactionsPanel({ 
  form, setForm, addTransaction, categories, 
  query, setQuery, filteredTransactions, 
  updateTransaction, deleteTransaction, exportPdf
}) {
  const [editId, setEditId] = useState(null);

  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const handleTypeSelection = (newType) => {
    setForm(prev => ({ ...prev, type: newType, category: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addTransaction(e);
    if (form.title && form.amount && form.category) {
      setShowAddForm(false);
    }
  };

  const uniqueMonths = useMemo(() => {
    const months = new Set();
    filteredTransactions.forEach(t => {
      if (t.date) {
        months.add(t.date.substring(0, 7));
      }
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [filteredTransactions]);

  const fullyFilteredTransactions = useMemo(() => {
    return filteredTransactions
      .filter(item => {
        const matchesType = typeFilter === "all" || item.type === typeFilter;
        const matchesMonth = selectedMonth === "all" || (item.date && item.date.startsWith(selectedMonth));
        const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
        const matchesFromDate = !fromDate || (item.date && item.date >= fromDate);
        const matchesToDate = !toDate || (item.date && item.date <= toDate);
        return matchesType && matchesMonth && matchesCategory && matchesFromDate && matchesToDate;
      })
      .sort((a, b) => {
        return new Date(b.date || 0) - new Date(a.date || 0);
      });
  }, [filteredTransactions, typeFilter, selectedMonth, selectedCategory, fromDate, toDate]);

  const monthTotals = useMemo(() => {
    return fullyFilteredTransactions.reduce((totals, item) => {
      if (!item.date) return totals;
      const monthKey = item.date.slice(0, 7);
      const amount = Number(item.amount) || 0;
      totals[monthKey] = (totals[monthKey] || 0) + (item.type === "income" ? amount : -amount);
      return totals;
    }, {});
  }, [fullyFilteredTransactions]);

  const totalPages = Math.ceil(fullyFilteredTransactions.length / ITEMS_PER_PAGE) || 1;
  
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return fullyFilteredTransactions.slice(start, start + ITEMS_PER_PAGE);
  }, [fullyFilteredTransactions, currentPage]);

  const groupedTransactions = useMemo(() => {
    const groups = [];
    let currentMonthStr = "";
    let currentGroup = null;

    paginatedTransactions.forEach(item => {
      let monthLabel = "No date";
      let monthKey = "no-date";

      if (item.date) {
        const [year, month] = item.date.split("-");
        const dateObj = new Date(Number(year), Number(month) - 1, 1);
        if (!Number.isNaN(dateObj.valueOf())) {
          monthLabel = dateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" });
          monthKey = item.date.slice(0, 7);
        }
      }

      if (monthLabel !== currentMonthStr) {
        currentMonthStr = monthLabel;
        currentGroup = { monthKey, monthLabel, items: [] };
        groups.push(currentGroup);
      }

      currentGroup.items.push(item);
    });

    return groups;
  }, [paginatedTransactions]);

  const handleFilterChange = (filterSetter, value) => {
    filterSetter(value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] p-4 font-sans text-[#18191A] sm:p-6 lg:p-7">
      <TransactionFormModal
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        form={form}
        setForm={setForm}
        categories={categories}
        onSubmit={handleSubmit}
        onTypeSelection={handleTypeSelection}
      />
      <div className="grid items-start gap-6">

        <div className="hidden rounded-2xl border border-black/5 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <h2 className="mb-4 text-sm font-bold text-[#18191A]">Add transaction</h2>
          <form onSubmit={handleSubmit} className="grid gap-4">
            
            <label className={labelClass}>
              Title
              <input 
                value={form.title} 
                onChange={e => setForm({ ...form, title: e.target.value })} 
                placeholder="e.g. Lunch, Salary" 
                className={inputClass} 
              />
            </label>

            <label className={labelClass}>
              Amount
              <input 
                value={form.amount} 
                onChange={e => setForm({ ...form, amount: e.target.value })} 
                placeholder="0.00" 
                type="number" 
                className={inputClass} 
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className={labelClass}>
                Type
                <select 
                  value={form.type} 
                  onChange={e => handleTypeSelection(e.target.value)} 
                  className={selectClass}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </label>

              <label className={labelClass}>
                Category
                <select 
                  value={form.category || ""} 
                  onChange={e => setForm({ ...form, category: e.target.value })} 
                  className={selectClass}
                >
                  <option value="" disabled>Select category</option>
                  {categories.filter(c => c.type === form.type).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className={labelClass}>
              Date
              <input 
                value={form.date} 
                onChange={e => setForm({ ...form, date: e.target.value })} 
                type="date" 
                className={inputClass} 
              />
            </label>

            <label className={labelClass}>
              <div>Note <span className="font-normal text-[#9A9B94]">(optional)</span></div>
              <textarea 
                value={form.note} 
                onChange={e => setForm({ ...form, note: e.target.value })} 
                placeholder="Any extra details…" 
                rows={2} 
                className={`${inputClass} resize-y min-h-[76px]`} 
              />
            </label>

            <button 
              type="submit" 
              className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-growise-green px-4 text-[13px] font-semibold text-white transition-all hover:bg-[#325c0e] active:scale-[0.99]"
            >
              <Plus size={15} /> Add transaction
            </button>
          </form>
        </div>

        <div className="flex flex-col rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden min-h-[640px]">
          
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/5 p-4 sm:px-5 bg-white">
            <h2 className="text-sm font-bold text-[#18191A]">Transaction history</h2>
            
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => exportPdf?.({ title: "GroWise Transaction Analysis", rangeLabel: "Filtered transaction range", from: fromDate, to: toDate })}
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-black/10 bg-[#F7F8F4] px-3 text-xs font-bold text-[#52534E] transition hover:bg-[#EAF3DE] hover:text-growise-green w-full sm:w-auto justify-center"
              >
                <Download size={13} /> Export PDF
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="inline-flex min-h-9 items-center gap-2 rounded-full bg-growise-green px-3 text-xs font-bold text-white transition hover:bg-[#325c0e] w-full justify-center sm:w-auto"
              >
                <Plus size={13} /> Add
              </button>
              <div className="flex items-center gap-2 rounded-full border border-black/10 bg-[#F7F8F4] px-3.5 py-1.5 focus-within:border-growise-green/40 transition w-full sm:w-auto">
                <Search size={14} className="text-[#9A9B94]" />
                <input 
                  value={query} 
                  onChange={e => { setQuery(e.target.value); setCurrentPage(1); }} 
                  placeholder="Search history..."
                  className="w-full sm:w-36 bg-transparent text-xs text-[#18191A] outline-none placeholder-[#9A9B94]" 
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-end border-b border-black/5 bg-[#F7F8F4]/20 p-4 gap-3">
            
            <div className="grid gap-1 flex-1 sm:flex-initial">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A9B94]">Show Type</span>
              <div className="flex rounded-lg bg-[#F7F8F4] p-1 border border-black/5 min-w-[210px]">
                {["all", "expense", "income"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => { handleFilterChange(setTypeFilter, t); handleFilterChange(setSelectedCategory, "all"); }}
                    className={`flex-1 text-[11px] font-bold uppercase tracking-wider py-1.5 rounded-md transition ${
                      typeFilter === t 
                        ? "bg-white text-[#18191A] shadow-[0_1px_2px_rgba(0,0,0,0.05)]" 
                        : "text-[#52534E] hover:text-[#18191A]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-1 flex-1 sm:flex-initial sm:min-w-[130px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A9B94]">Month</span>
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={e => handleFilterChange(setSelectedMonth, e.target.value)}
                  className={`${selectClass} !min-h-[34px] !py-1 text-xs`}
                >
                  <option value="all">All Months</option>
                  {uniqueMonths.map(m => {
                    const [yr, mn] = m.split("-");
                    const label = new Date(yr, mn - 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
                    return <option key={m} value={m}>{label}</option>;
                  })}
                </select>
              </div>
            </div>

            <div className="grid gap-1 flex-1 sm:flex-initial sm:min-w-[140px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A9B94]">Category</span>
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={e => handleFilterChange(setSelectedCategory, e.target.value)}
                  className={`${selectClass} !min-h-[34px] !py-1 text-xs`}
                >
                  <option value="all">All Categories</option>
                  {categories
                    .filter(c => typeFilter === "all" || c.type === typeFilter)
                    .map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))
                  }
                </select>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-black/[0.06] pt-3 sm:pt-0 sm:pl-3">
              <div className="grid gap-1 w-full sm:w-auto">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A9B94]">From Date</span>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
                  className={`${inputClass} !min-h-[34px] !py-1 text-xs w-full sm:w-32 text-[#52534E]`}
                />
              </div>
              
              <div className="grid gap-1 w-full sm:w-auto">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A9B94]">To Date</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
                  className={`${inputClass} !min-h-[34px] !py-1 text-xs w-full sm:w-32 text-[#52534E]`}
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[500px]">
            {groupedTransactions.length ? (
              groupedTransactions.map(group => {
                const displayTotal = monthTotals[group.monthKey] || 0;
                const isPositive = displayTotal > 0;

                return (
                  <div key={group.monthLabel} className="relative">
                    
                    <div className="sticky top-0 z-10 bg-[#F7F8F4] px-4 py-2 border-b border-t border-black/5 text-[11px] font-bold uppercase tracking-wider text-[#52534E] flex items-center justify-between">
                      <span>{group.monthLabel}</span>
                      <span className={`font-mono text-[11px] ${isPositive ? "text-[#5ba91a]" : "text-[#52534E]"}`}>
                        {isPositive ? "+" : ""}{money.format(displayTotal)}
                      </span>
                    </div>

                    <div className="divide-y divide-black/5 bg-white">
                      {group.items.map(item => (
                        editId === item.id ? (
                          <EditRow 
                            key={item.id} 
                            item={item} 
                            categories={categories}
                            onSave={draft => { updateTransaction(item.id, { ...draft, amount: Number(draft.amount) }); setEditId(null); }}
                            onCancel={() => setEditId(null)} 
                          />
                        ) : (
                          <div 
                            key={item.id} 
                            className="flex items-center gap-3.5 p-4 sm:px-5 transition-colors hover:bg-[#F7F8F4]/40"
                          >
                            <span 
                              className="h-2.5 w-2.5 rounded-full shrink-0" 
                              style={{ background: categoryColor(categories, item.category) }} 
                            />
                            
                            <div className="flex-1 min-w-0">
                              <div className="truncate text-sm font-semibold tracking-tight text-[#18191A]">
                                {item.title}
                              </div>
                              <div className="text-[11px] text-[#52534E] font-medium mt-0.5">
                                {categoryName(categories, item.category)} <span className="text-[#9A9B94] mx-1">·</span> {item.date}
                              </div>
                            </div>

                            <div className={`text-sm font-bold shrink-0 px-1 font-mono ${item.type === "income" ? "text-[#5ba91a]" : "text-[#c02c2c]"}`}>
                              {item.type === "income" ? "+" : ""}{money.format(item.amount)}
                            </div>

                            <div className="flex items-center gap-1.5 pl-1 shrink-0">
                              <button 
                                onClick={() => setEditId(item.id)} 
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/5 bg-[#F7F8F4] text-[#9A9B94] transition hover:border-growise-green/20 hover:bg-[#EAF3DE] hover:text-growise-green"
                              >
                                <Pencil size={13} />
                              </button>
                              <button 
                                onClick={() => deleteTransaction(item.id)} 
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/5 bg-[#F7F8F4] text-[#9A9B94] transition hover:border-[#A32D2D]/20 hover:bg-[#FCEBEB] hover:text-[#A32D2D]"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        )
                      ))}
                    </div>

                  </div>
                );
              })
            ) : (
              <div className="py-24 px-4 text-center">
                <div className="text-3xl mb-3.5">🔍</div>
                <h3 className="text-[14px] font-bold text-[#18191A] mb-1">No matches found</h3>
                <p className="text-xs text-[#52534E] max-w-xs mx-auto">Try loosening your target search text or modifying your current active filters above.</p>
              </div>
            )}
          </div>

          {fullyFilteredTransactions.length > ITEMS_PER_PAGE && (
            <div className="flex items-center justify-between border-t border-black/5 px-4 py-3.5 bg-[#F7F8F4]/20 mt-auto sm:pr-24">
              <span className="text-[11px] font-medium text-[#52534E]">
                Showing {Math.min(fullyFilteredTransactions.length, (currentPage - 1) * ITEMS_PER_PAGE + 1)}–{Math.min(fullyFilteredTransactions.length, currentPage * ITEMS_PER_PAGE)} of {fullyFilteredTransactions.length} records
              </span>
              
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/5 bg-white text-[#52534E] transition enabled:hover:bg-[#F7F8F4] enabled:active:scale-95 disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="px-2.5 text-xs font-bold text-[#18191A]">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/5 bg-white text-[#52534E] transition enabled:hover:bg-[#F7F8F4] enabled:active:scale-95 disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
