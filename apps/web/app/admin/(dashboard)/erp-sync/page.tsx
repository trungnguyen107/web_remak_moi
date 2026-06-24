"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle, XCircle, AlertCircle, RefreshCw, Database, Wand2, ChevronDown } from "lucide-react";
import * as XLSX from "xlsx";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface StockItem { item_code: string; item_name: string; balance_qty: number }
interface MatchResult {
  item_code: string; item_name: string; balance_qty: number;
  product_id: number | null; product_name: string | null; product_sku: string | null;
  current_erp_code: string | null; current_stock: number | null;
  match_type: "erp_code" | "sku" | "none";
}
interface PreviewData { total: number; matched: number; unmatched: number; items: MatchResult[] }

interface AutoSuggestion { item_code: string; item_name: string; score: number }
interface AutoMatchRow {
  product_id: number; variant_id?: number | null;
  name: string; sku: string; type: "product" | "variant";
  current_erp_code: string | null;
  suggestions: AutoSuggestion[];
}

async function getAdminToken() {
  const res = await fetch("/api/admin-token");
  const data = await res.json();
  return data.token as string;
}

// ─── Stock Ledger Tab ─────────────────────────────────────────────────────────

function StockLedgerTab() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedItems, setParsedItems] = useState<StockItem[]>([]);
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyResult, setApplyResult] = useState<{ updated: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "matched" | "unmatched">("all");

  function parseXlsx(file: File) {
    return new Promise<StockItem[]>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const buffer = e.target?.result;
          const wb = XLSX.read(buffer, { type: "array" });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" });
          const itemMap = new Map<string, StockItem>();
          for (const row of rows) {
            const item_code = String(row["Item"] || "").trim();
            const item_name = String(row["Item Name"] || "").trim();
            const balance_qty = Number(row["Balance Qty"] ?? 0);
            if (item_code) itemMap.set(item_code, { item_code, item_name, balance_qty });
          }
          resolve(Array.from(itemMap.values()));
        } catch (err) { reject(err); }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name); setError(null); setPreview(null); setApplyResult(null);
    try {
      const items = await parseXlsx(file);
      setParsedItems(items);
    } catch { setError("Không đọc được file. Vui lòng chọn file Excel (.xlsx) đúng định dạng."); }
  }

  async function handlePreview() {
    if (!parsedItems.length) return;
    setLoading(true); setError(null);
    try {
      const token = await getAdminToken();
      const res = await fetch(`${API_BASE}/sync/admin/preview-match`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: parsedItems }),
      });
      if (!res.ok) throw new Error(`Lỗi ${res.status}`);
      const data = await res.json();
      setPreview(data); setFilter("all");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally { setLoading(false); }
  }

  async function handleApply() {
    if (!preview) return;
    setApplying(true); setError(null);
    try {
      const token = await getAdminToken();
      const mappings = preview.items
        .filter((r) => r.product_id !== null)
        .map((r) => ({ item_code: r.item_code, product_id: r.product_id!, balance_qty: r.balance_qty }));
      const res = await fetch(`${API_BASE}/sync/admin/apply-codes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mappings }),
      });
      if (!res.ok) throw new Error(`Lỗi ${res.status}`);
      const data = await res.json();
      setApplyResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally { setApplying(false); }
  }

  const filteredItems = preview?.items.filter((r) => {
    if (filter === "matched") return r.product_id !== null;
    if (filter === "unmatched") return r.product_id === null;
    return true;
  }) ?? [];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Database className="w-5 h-5 text-brand-green" />
          <h2 className="font-semibold text-slate-900 dark:text-white">1. Chọn file Stock Ledger</h2>
        </div>
        <div
          className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center cursor-pointer hover:border-brand-green transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-10 h-10 mx-auto text-slate-400 mb-3" />
          {fileName ? (
            <div>
              <p className="font-medium text-slate-900 dark:text-white">{fileName}</p>
              <p className="text-sm text-slate-500 mt-1">{parsedItems.length} mã sản phẩm duy nhất</p>
            </div>
          ) : (
            <div>
              <p className="font-medium text-slate-600 dark:text-slate-300">Kéo thả hoặc click để chọn file</p>
              <p className="text-sm text-slate-400 mt-1">Hỗ trợ: .xlsx (Stock Ledger từ ERPNext)</p>
            </div>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFileChange} />
        {parsedItems.length > 0 && !preview && (
          <button onClick={handlePreview} disabled={loading}
            className="mt-4 w-full bg-brand-green hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
            {loading ? "Đang kiểm tra..." : "Kiểm tra kết quả match"}
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-center gap-3 text-red-700 dark:text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span>
        </div>
      )}
      {applyResult && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-center gap-3 text-green-700 dark:text-green-400">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>Đã cập nhật thành công <strong>{applyResult.updated}</strong> sản phẩm (mã ERP + tồn kho).</span>
        </div>
      )}

      {preview && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-brand-green" />
              <h2 className="font-semibold text-slate-900 dark:text-white">2. Xem trước kết quả</h2>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-green-600"><CheckCircle className="w-4 h-4" /> {preview.matched} khớp</span>
              <span className="flex items-center gap-1.5 text-red-500"><XCircle className="w-4 h-4" /> {preview.unmatched} không khớp</span>
              <span className="text-slate-500">/ {preview.total} tổng</span>
            </div>
          </div>
          <div className="flex gap-2">
            {(["all", "matched", "unmatched"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === f ? "bg-brand-green text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}>
                {f === "all" ? "Tất cả" : f === "matched" ? "Đã khớp" : "Chưa khớp"}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Mã ERP</th>
                  <th className="text-left px-4 py-3 font-medium">Tên ERP</th>
                  <th className="text-right px-4 py-3 font-medium">Tồn kho</th>
                  <th className="text-left px-4 py-3 font-medium">Sản phẩm web</th>
                  <th className="text-center px-4 py-3 font-medium">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredItems.map((item) => (
                  <tr key={item.item_code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">{item.item_code}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300 max-w-[220px] truncate">{item.item_name}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900 dark:text-white">{item.balance_qty.toLocaleString("vi-VN", { maximumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3 max-w-[200px]">
                      {item.product_id ? (
                        <div><p className="text-slate-900 dark:text-white truncate">{item.product_name}</p><p className="text-xs text-slate-400">{item.product_sku}</p></div>
                      ) : (<span className="text-slate-400 italic text-xs">Không tìm thấy</span>)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.product_id ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-xs font-medium">
                          <CheckCircle className="w-3 h-3" />{item.match_type === "sku" ? "SKU" : "ERP"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 text-xs font-medium">
                          <XCircle className="w-3 h-3" />Chưa khớp
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!applyResult && preview.matched > 0 && (
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-center justify-between">
              <div className="text-sm text-slate-500">
                Sẽ cập nhật <strong className="text-slate-900 dark:text-white">{preview.matched}</strong> sản phẩm — gán mã ERP và đồng bộ tồn kho.
                {preview.unmatched > 0 && <span className="ml-2 text-slate-400">({preview.unmatched} mã không tìm thấy sẽ bỏ qua.)</span>}
              </div>
              <button onClick={handleApply} disabled={applying}
                className="bg-brand-green hover:bg-green-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2">
                {applying ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                {applying ? "Đang áp dụng..." : "Áp dụng cập nhật"}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-5 text-sm text-blue-700 dark:text-blue-300 space-y-2">
        <p className="font-semibold">Hướng dẫn:</p>
        <ol className="list-decimal list-inside space-y-1 text-blue-600 dark:text-blue-400">
          <li>Xuất file <strong>Stock Ledger</strong> từ ERPNext (Report → Stock Ledger → Export Excel)</li>
          <li>Upload file lên đây để kiểm tra kết quả match với sản phẩm trên web</li>
          <li>Xem kết quả — hệ thống sẽ khớp theo <em>Mã ERP</em> trước, rồi đến <em>SKU</em></li>
          <li>Bấm <strong>Áp dụng</strong> để gán mã ERP và cập nhật tồn kho cho các sản phẩm đã khớp</li>
        </ol>
      </div>
    </div>
  );
}

// ─── Auto-match Tab ───────────────────────────────────────────────────────────

function ScoreBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color = pct >= 50 ? "bg-green-100 text-green-700" : pct >= 25 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-600";
  return <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold font-mono ${color}`}>{pct}%</span>;
}

function AutoMatchTab() {
  const [rows, setRows] = useState<AutoMatchRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyResult, setApplyResult] = useState<{ updated: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // selected[idx] = chosen item_code (empty string = skip)
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  async function handleRun() {
    setLoading(true); setError(null); setApplyResult(null); setRows([]); setSelected({}); setChecked({});
    try {
      const token = await getAdminToken();
      const res = await fetch(`${API_BASE}/sync/auto-match`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Lỗi ${res.status}: ${await res.text()}`);
      const data: AutoMatchRow[] = await res.json();
      setRows(data);
      // auto-select top suggestion; auto-check if score >= 0.25
      const initSelected: Record<number, string> = {};
      const initChecked: Record<number, boolean> = {};
      data.forEach((row, i) => {
        const top = row.suggestions[0];
        initSelected[i] = top?.item_code ?? "";
        initChecked[i] = (top?.score ?? 0) >= 0.25;
      });
      setSelected(initSelected);
      setChecked(initChecked);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally { setLoading(false); }
  }

  async function handleApply() {
    setApplying(true); setError(null);
    try {
      const token = await getAdminToken();
      const mappings = rows
        .filter((_, i) => checked[i] && selected[i])
        .map((row, i) => ({
          product_id: row.product_id,
          variant_id: row.variant_id ?? null,
          item_code: selected[rows.indexOf(row)] || selected[i],
        }));
      const res = await fetch(`${API_BASE}/sync/admin/apply-auto-match`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mappings }),
      });
      if (!res.ok) throw new Error(`Lỗi ${res.status}`);
      const data = await res.json();
      setApplyResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally { setApplying(false); }
  }

  const checkedCount = Object.values(checked).filter(Boolean).length;
  const noSuggestionCount = rows.filter(r => r.suggestions.length === 0).length;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Wand2 className="w-5 h-5 text-indigo-500" />
              <h2 className="font-semibold text-slate-900 dark:text-white">Auto-match theo tên sản phẩm</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Hệ thống sẽ so sánh tên sản phẩm web với tên item trong ERPNext bằng Jaccard similarity,
              gợi ý top 5 kết quả cho từng sản phẩm/biến thể chưa có mã ERP.
            </p>
          </div>
          <button onClick={handleRun} disabled={loading}
            className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 text-sm">
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {loading ? "Đang phân tích..." : rows.length > 0 ? "Chạy lại" : "Chạy Auto-match"}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-center gap-3 text-red-700 dark:text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span>
        </div>
      )}

      {applyResult && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-center gap-3 text-green-700 dark:text-green-400">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>Đã gán mã ERP cho <strong>{applyResult.updated}</strong> sản phẩm/biến thể.</span>
        </div>
      )}

      {rows.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="text-sm text-slate-500">
              <span className="font-semibold text-slate-900 dark:text-white">{rows.length}</span> sản phẩm/biến thể chưa có mã ERP
              {noSuggestionCount > 0 && <span className="ml-2 text-slate-400">· {noSuggestionCount} không tìm thấy gợi ý</span>}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">{checkedCount} đã chọn</span>
              <button onClick={handleApply} disabled={applying || checkedCount === 0}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors disabled:opacity-40 flex items-center gap-2">
                {applying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                {applying ? "Đang áp dụng..." : `Áp dụng ${checkedCount} mục`}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 w-8"></th>
                  <th className="text-left px-4 py-3">Sản phẩm / Biến thể</th>
                  <th className="text-left px-4 py-3">SKU</th>
                  <th className="text-left px-4 py-3 min-w-[280px]">ERP Item gợi ý</th>
                  <th className="text-center px-4 py-3">Độ khớp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row, i) => {
                  const topScore = row.suggestions[0]?.score ?? 0;
                  return (
                    <tr key={i} className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${checked[i] ? "" : "opacity-50"}`}>
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={!!checked[i]} disabled={row.suggestions.length === 0}
                          onChange={e => setChecked(prev => ({ ...prev, [i]: e.target.checked }))}
                          className="w-4 h-4 accent-indigo-600 cursor-pointer" />
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800 dark:text-slate-100 line-clamp-1">{row.name}</p>
                        <span className={`inline-block mt-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded ${row.type === "variant" ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
                          {row.type === "variant" ? "Biến thể" : "Sản phẩm"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{row.sku}</td>
                      <td className="px-4 py-3">
                        {row.suggestions.length === 0 ? (
                          <span className="text-xs text-slate-400 italic">Không tìm thấy</span>
                        ) : (
                          <div className="relative">
                            <select value={selected[i] ?? ""}
                              onChange={e => {
                                setSelected(prev => ({ ...prev, [i]: e.target.value }));
                                setChecked(prev => ({ ...prev, [i]: !!e.target.value }));
                              }}
                              className="w-full pl-2.5 pr-8 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono bg-white dark:bg-slate-900 outline-none focus:border-indigo-400 appearance-none cursor-pointer">
                              <option value="">(Bỏ qua)</option>
                              {row.suggestions.map(s => (
                                <option key={s.item_code} value={s.item_code}>
                                  {s.item_code} — {s.item_name.slice(0, 45)}{s.item_name.length > 45 ? "…" : ""} ({Math.round(s.score * 100)}%)
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {row.suggestions.length > 0 && <ScoreBadge score={topScore} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && rows.length === 0 && !error && (
        <div className="text-center py-16 text-slate-400 text-sm">
          <Wand2 className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <p>Bấm <strong className="text-slate-600">"Chạy Auto-match"</strong> để bắt đầu phân tích.</p>
          <p className="mt-1 text-xs text-slate-400">Chỉ hiển thị sản phẩm/biến thể chưa có mã ERPNext.</p>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ErpSyncPage() {
  const [tab, setTab] = useState<"stock" | "automatch">("automatch");

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Đồng bộ ERPNext</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Ghép mã sản phẩm web với ERPNext item code để tự động đẩy báo giá.
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        <button onClick={() => setTab("automatch")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${tab === "automatch" ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
          <Wand2 className="w-4 h-4" /> Auto-match tên
        </button>
        <button onClick={() => setTab("stock")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${tab === "stock" ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
          <Database className="w-4 h-4" /> Stock Ledger
        </button>
      </div>

      {tab === "automatch" ? <AutoMatchTab /> : <StockLedgerTab />}
    </div>
  );
}
