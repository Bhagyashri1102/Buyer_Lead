import { readJSON, writeJSON, initStores, newId, LS_KEYS, getCurrentUser } from "./storage";
import { validateBuyer } from "./validators";
import { saveAs } from "file-saver";
import Papa from "papaparse";
import dayjs from "dayjs";

initStores();

const PAGE_SIZE = 10;

function nowISO(){ return new Date().toISOString(); }

export function listBuyers({ page=1, filters={}, q="", sortBy="updatedAt", sortDir="desc" } = {}) {
  const all = readJSON(LS_KEYS.BUYERS);
  let arr = all.slice();

  // filters: city, propertyType, status, timeline
  Object.entries(filters).forEach(([k,v]) => {
    if (!v) return;
    arr = arr.filter(b => String(b[k]) === String(v));
  });

  // search
  if (q && q.trim()) {
    const qq = q.toLowerCase();
    arr = arr.filter(b => 
      (b.fullName||"").toLowerCase().includes(qq) ||
      (b.phone||"").includes(qq) ||
      (b.email||"").toLowerCase().includes(qq)
    );
  }

  // sort
  arr.sort((a,b) => {
    const A = a[sortBy] || "";
    const B = b[sortBy] || "";
    if (A === B) return 0;
    if (sortDir === "desc") return (A < B) ? 1 : -1;
    return (A < B) ? -1 : 1;
  });

  const total = arr.length;
  const start = (page-1)*PAGE_SIZE;
  const pageData = arr.slice(start, start + PAGE_SIZE);
  return { total, page, totalPages: Math.ceil(total / PAGE_SIZE), buyers: pageData };
}

export function getBuyer(id) {
  const all = readJSON(LS_KEYS.BUYERS);
  return all.find(b => b.id === id) || null;
}

export function createBuyer(data) {
  const user = getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  // validate
  const v = validateBuyer(data);
  if (!v.success) return { error: v.error };

  const buyer = {
    ...v.data,
    id: newId(),
    ownerId: user.id,
    createdAt: nowISO(),
    updatedAt: nowISO()
  };
  const all = readJSON(LS_KEYS.BUYERS);
  all.unshift(buyer);
  writeJSON(LS_KEYS.BUYERS, all);

  // history
  addHistory(buyer.id, user.id, { created: v.data });

  return { buyer };
}

export function updateBuyer(id, data, clientUpdatedAt) {
  const user = getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const all = readJSON(LS_KEYS.BUYERS);
  const idx = all.findIndex(b => b.id === id);
  if (idx === -1) return { error: "Not found" };
  const existing = all[idx];
  if (existing.ownerId !== user.id) return { error: "Forbidden" };

  // concurrency check
  if (clientUpdatedAt && existing.updatedAt !== clientUpdatedAt) {
    return { error: "stale" };
  }

  // validate merged object
  const merged = { ...existing, ...data };
  const v = validateBuyer(merged);
  if (!v.success) return { error: v.error };

  const updated = { ...existing, ...v.data, updatedAt: nowISO() };
  all[idx] = updated;
  writeJSON(LS_KEYS.BUYERS, all);

  addHistory(id, user.id, { updated: v.data });

  return { buyer: updated };
}

export function deleteBuyer(id) {
  const user = getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const all = readJSON(LS_KEYS.BUYERS);
  const idx = all.findIndex(b => b.id === id);
  if (idx === -1) return { error: "Not found" };
  if (all[idx].ownerId !== user.id) return { error: "Forbidden" };
  all.splice(idx,1);
  writeJSON(LS_KEYS.BUYERS, all);
  addHistory(id, user.id, { deleted: true });
  return { ok: true };
}

export function addHistory(buyerId, changedBy, diff) {
  const hist = readJSON(LS_KEYS.HISTORY);
  hist.unshift({ id: newId(), buyerId, changedBy, changedAt: nowISO(), diff });
  writeJSON(LS_KEYS.HISTORY, hist);
}

export function getHistoryForBuyer(buyerId, limit=5) {
  const hist = readJSON(LS_KEYS.HISTORY).filter(h => h.buyerId === buyerId).slice(0,limit);
  return hist;
}

// CSV export: pass same filters/search to get exported rows
export function exportCSV(filteredList) {
  // filteredList is array of buyer objects to export
  const header = ["fullName","email","phone","city","propertyType","bhk","purpose","budgetMin","budgetMax","timeline","source","notes","tags","status","ownerId","createdAt","updatedAt"];
  const rows = filteredList.map(b => header.map(h => {
    let v = b[h];
    if (Array.isArray(v)) v = v.join(",");
    return v ?? "";
  }));
  const csv = [header, ...rows].map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, "buyers_export.csv");
}

// CSV import: rows is array of objects from CSV header -> value
// Validate each row using validateBuyer, return error rows (row#, message). If none, insert all.
export function importCSVRows(rows, ownerIdOverride) {
  if (rows.length > 200) return { error: "Max 200 rows allowed" };
  const parseErrors = [];
  const valid = [];
  rows.forEach((r, idx) => {
    // convert numeric strings to numbers for budgets
    const toInsert = {
      fullName: r.fullName,
      email: r.email || undefined,
      phone: r.phone,
      city: r.city,
      propertyType: r.propertyType,
      bhk: r.bhk || undefined,
      purpose: r.purpose,
      budgetMin: r.budgetMin ? Number(r.budgetMin) : undefined,
      budgetMax: r.budgetMax ? Number(r.budgetMax) : undefined,
      timeline: r.timeline,
      source: r.source,
      notes: r.notes,
      tags: r.tags ? String(r.tags).split(",").map(s=>s.trim()).filter(Boolean) : [],
      status: r.status || "New"
    };
    const v = validateBuyer(toInsert);
    if (!v.success) {
      parseErrors.push({ row: idx+2, message: v.error.errors.map(e=>e.message).join("; ") });
    } else valid.push(v.data);
  });

  if (parseErrors.length) return { rowErrors: parseErrors };

  // transaction-like: if any insert fails we can revert - but localStorage operations here are synchronous
  const all = readJSON(LS_KEYS.BUYERS);
  const user = getCurrentUser();
  const ownerId = ownerIdOverride || (user && user.id);
  if (!ownerId) return { error: "Unauthorized" };

  const newRecords = valid.map(v => ({ ...v, id: new Date().getTime().toString()+"_"+Math.random().toString(36).slice(2), ownerId, createdAt: nowISO(), updatedAt: nowISO() }));
  const merged = [...newRecords.reverse(), ...all];
  writeJSON(LS_KEYS.BUYERS, merged);

  // push history entries
  const hist = readJSON(LS_KEYS.HISTORY);
  newRecords.forEach(nr => hist.unshift({ id: newId(), buyerId: nr.id, changedBy: ownerId, changedAt: nowISO(), diff: { created: nr } }));
  writeJSON(LS_KEYS.HISTORY, hist);

  return { inserted: newRecords.length };
}
