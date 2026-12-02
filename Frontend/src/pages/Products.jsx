import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { createProduct, getCompanies, getProducts, errMsg } from "../ApiClient/api";
import { useAuth } from "../context/AuthContext";
import {
  PRODUCT_TYPES,
  RISK_CATEGORIES,
  RISK_TONES,
  formatProductType,
  formatRiskLevel,
  getStatusMeta,
} from "../utils/complianceLabels";
import {
  PackageIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "../components/Icons";
import {
  Alert,
  Badge,
  EmptyState,
  Modal,
  PageLoader,
  Spinner,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from "../components/ui";

const emptyForm = {
  productName: "", productCode: "", description: "", productType: "", company: "",
  deviceClass: "", riskCategory: "", intendedUse: "", market: "",
};

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "complaint", label: "Compliant" },
  { value: "non_complaint", label: "Non-compliant" },
  { value: "under_review", label: "Under review" },
  { value: "draft", label: "Draft" },
];

const Products = () => {
  const { user } = useAuth();
  const canCreate = user?.role === "user"; // backend: isUser middleware
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [approvals, setApprovals] = useState([]);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    try {
      setPageError("");
      const [p, c] = await Promise.all([
        getProducts(),
        canCreate ? getCompanies() : Promise.resolve([]),
      ]);
      setProducts(p);
      setCompanies(c);
    } catch (e) {
      setPageError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [p, c] = await Promise.all([
          getProducts(),
          canCreate ? getCompanies() : Promise.resolve([]),
        ]);
        if (active) {
          setProducts(p);
          setCompanies(c);
        }
      } catch (e) {
        if (active) setPageError(errMsg(e));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [canCreate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const status = p.complaineStatus || "draft";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (!q) return true;
      return [p.productName, p.productCode, formatProductType(p.productType), p.description]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q));
    });
  }, [products, query, statusFilter]);

  const handleOpen = () => {
    setFormError("");
    setOpen(true);
  };

  const handleClose = () => {
    setFormError("");
    setOpen(false);
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "market") return;
        // Skip empty optional fields (especially enum riskCategory) so backend validation passes
        if (v !== "") fd.append(k, v);
      });
      // backend does JSON.parse() on these two fields, so they must be JSON strings
      fd.append("market", JSON.stringify(form.market.split(",").map((m) => m.trim()).filter(Boolean)));
      const cleanApprovals = approvals.filter((a) => a.authority || a.approvalNumber || a.approvalDate);
      fd.append("approvals", JSON.stringify(cleanApprovals));
      files.slice(0, 5).forEach((f) => fd.append("images", f));
      await createProduct(fd);
      setOpen(false);
      setForm(emptyForm);
      setApprovals([]);
      setFiles([]);
      await reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const updateApproval = (i, k, v) =>
    setApprovals((a) => a.map((row, idx) => (idx === i ? { ...row, [k]: v } : row)));

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selected].slice(0, 5));
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Products
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track products, regulatory classifications, approvals, and compliance scores.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={handleOpen}
            disabled={!loading && companies.length === 0}
            className={btnPrimary}
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add product</span>
          </button>
        )}
      </div>

      {pageError && <Alert variant="error">{pageError}</Alert>}
      {canCreate && !loading && companies.length === 0 && (
        <Alert
          variant="info"
          action={
            <Link
              to="/organization"
              className="inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              Add organization
            </Link>
          }
        >
          Create an organization first — every product belongs to one.
        </Alert>
      )}

      {products.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === f.value
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <PageLoader label="Loading products..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<PackageIcon className="h-6 w-6" />}
          title="No products yet"
          description={
            canCreate
              ? "Add your first product dossier to start tracking approvals and compliance readiness."
              : "Products registered by organizations will appear here."
          }
          action={
            canCreate && companies.length > 0 ? (
              <button type="button" onClick={handleOpen} className={btnPrimary}>
                <PlusIcon className="h-4 w-4" />
                <span>Add product</span>
              </button>
            ) : null
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchIcon className="h-6 w-6" />}
          title="No matching products"
          description="Try clearing your search or selecting a different status filter."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const status = getStatusMeta(p.complaineStatus);
            const risk = p.regulatory?.riskCategory;
            const score = Math.max(0, Math.min(p.complainceScore ?? 0, 100));
            const subtitle = [formatProductType(p.productType), p.productCode].filter(Boolean).join(" · ");
            const hasImage = Boolean(p.images?.[0]?.url && p.images[0].url.match(/\.(jpe?g|png|webp)(\?|$)/i));

            return (
              <div
                key={p._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
              >
                {hasImage ? (
                  <div className="h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={p.images[0].url}
                      alt={p.productName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-24 items-center justify-between bg-gradient-to-br from-indigo-50 via-slate-50 to-sky-50 px-5 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-400">
                      <PackageIcon className="h-5 w-5" />
                    </div>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                        {p.productName}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {subtitle}
                      </p>
                    </div>
                    {hasImage && <Badge tone={status.tone}>{status.label}</Badge>}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {risk && (
                      <Badge tone={RISK_TONES[risk] || "neutral"}>
                        Risk: {formatRiskLevel(risk)}
                      </Badge>
                    )}
                    <Badge tone="neutral">Score: {score}/100</Badge>
                  </div>

                  {p.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {p.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={handleClose}
        title="Add product"
        subtitle="Provide product metadata, regulatory details, approvals, and supporting files."
        footer={
          <>
            <button type="button" onClick={handleClose} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" form="product-form" disabled={saving} className={btnPrimary}>
              {saving && <Spinner size="sm" className="border-white border-t-transparent" />}
              <span>{saving ? "Saving..." : "Create product"}</span>
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={submit} className="space-y-5">
          {formError && <Alert variant="error">{formError}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-name" className={labelClass}>
                Product name<span className="ml-0.5 text-rose-500">*</span>
              </label>
              <input id="prod-name" required value={form.productName} onChange={set("productName")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="prod-code" className={labelClass}>Product code</label>
              <input id="prod-code" value={form.productCode} onChange={set("productCode")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="prod-company" className={labelClass}>
                Organization<span className="ml-0.5 text-rose-500">*</span>
              </label>
              <select id="prod-company" required value={form.company} onChange={set("company")} className={inputClass}>
                <option value="">Select organization</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>{c.dbaName}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prod-type" className={labelClass}>
                Product type<span className="ml-0.5 text-rose-500">*</span>
              </label>
              <select id="prod-type" required value={form.productType} onChange={set("productType")} className={inputClass}>
                <option value="">Select product type</option>
                {PRODUCT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prod-device" className={labelClass}>Device class</label>
              <input id="prod-device" value={form.deviceClass} onChange={set("deviceClass")} placeholder="e.g. Class IIa" className={inputClass} />
            </div>
            <div>
              <label htmlFor="prod-risk" className={labelClass}>Risk category</label>
              <select id="prod-risk" value={form.riskCategory} onChange={set("riskCategory")} className={inputClass}>
                <option value="">None</option>
                {RISK_CATEGORIES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className={labelClass}>Description</label>
            <textarea id="prod-desc" rows={3} value={form.description} onChange={set("description")} className={inputClass} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-use" className={labelClass}>Intended use</label>
              <input id="prod-use" value={form.intendedUse} onChange={set("intendedUse")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="prod-market" className={labelClass}>Markets (comma separated)</label>
              <input id="prod-market" placeholder="India, USA, EU" value={form.market} onChange={set("market")} className={inputClass} />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Approvals
              </h3>
              <button
                type="button"
                onClick={() => setApprovals((a) => [...a, { authority: "", approvalNumber: "", approvalDate: "" }])}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Add approval</span>
              </button>
            </div>

            {approvals.length === 0 ? (
              <p className="text-xs text-slate-400">No regulatory approvals attached yet.</p>
            ) : (
              <div className="space-y-3">
                {approvals.map((a, i) => (
                  <div
                    key={i}
                    className="grid items-end gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-[1fr_1fr_1fr_auto] dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div>
                      <label className={labelClass}>Authority</label>
                      <input value={a.authority} onChange={(e) => updateApproval(i, "authority", e.target.value)} placeholder="FDA / CDSCO" className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Approval no.</label>
                      <input value={a.approvalNumber} onChange={(e) => updateApproval(i, "approvalNumber", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Approval date</label>
                      <input type="date" value={a.approvalDate} onChange={(e) => updateApproval(i, "approvalDate", e.target.value)} className={inputClass} />
                    </div>
                    <button
                      type="button"
                      aria-label="Remove approval"
                      onClick={() => setApprovals((x) => x.filter((_, idx) => idx !== i))}
                      className="justify-self-end rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <label className={labelClass}>Supporting images / PDFs (max 5)</label>
            <label
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-indigo-500 ${
                files.length >= 5 ? "pointer-events-none opacity-50" : ""
              }`}
            >
              <UploadIcon className="h-5 w-5 text-slate-400" />
              <span className="mt-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                Click to upload files ({files.length}/5)
              </span>
              <span className="mt-0.5 text-xs text-slate-400">JPG, PNG, WEBP, or PDF</span>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                disabled={files.length >= 5}
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {files.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {files.map((file, idx) => (
                  <span
                    key={`${file.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 py-1 pr-2 pl-3 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span className="max-w-[180px] truncate">{file.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${file.name}`}
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
                    >
                      <XIcon className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Products;
