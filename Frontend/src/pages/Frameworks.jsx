import { useEffect, useMemo, useState } from "react";
import { createFramework, getFrameworks, errMsg } from "../ApiClient/api";
import { RISK_TONES, formatRiskLevel } from "../utils/complianceLabels";
import {
  ChevronDownIcon,
  PlusIcon,
  ScaleIcon,
  SearchIcon,
  TrashIcon,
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

const emptyControl = {
  controlId: "", title: "", description: "", requirementText: "", mandatory: true, riskLevel: "medium", tags: "",
};
const emptyForm = {
  name: "", shortCode: "", description: "", authority: "", country: "", version: "1.0", industry: "", appliesTo: [],
};

const APPLIES_TO_OPTIONS = [
  { value: "company", label: "Company" },
  { value: "product", label: "Product" },
];

const FRAMEWORK_RISKS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const formatAppliesTo = (values = []) =>
  values
    .map((v) => APPLIES_TO_OPTIONS.find((opt) => opt.value === v)?.label || v)
    .join(", ");

const Frameworks = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [controls, setControls] = useState([{ ...emptyControl }]);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    try {
      setPageError("");
      setItems(await getFrameworks());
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
        const list = await getFrameworks();
        if (active) setItems(list);
      } catch (e) {
        if (active) setPageError(errMsg(e));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((f) =>
      [f.name, f.shortCode, f.authority, f.country, f.industry]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q)),
    );
  }, [items, query]);

  const handleOpen = () => {
    setFormError("");
    setOpen(true);
  };

  const handleClose = () => {
    setFormError("");
    setOpen(false);
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggleAppliesTo = (value) => {
    setForm((f) => ({
      ...f,
      appliesTo: f.appliesTo.includes(value)
        ? f.appliesTo.filter((item) => item !== value)
        : [...f.appliesTo, value],
    }));
  };

  const setControl = (i, k, v) =>
    setControls((c) => c.map((row, idx) => (idx === i ? { ...row, [k]: v } : row)));

  const submit = async (e) => {
    e.preventDefault();
    if (form.appliesTo.length === 0) {
      setFormError('Please select at least one option for "Applies to".');
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await createFramework({
        ...form,
        shortCode: form.shortCode.toUpperCase(),
        controls: controls.map((c) => ({
          ...c,
          tags: c.tags.split(",").map((t) => t.trim()).filter(Boolean),
        })),
      });
      setOpen(false);
      setForm(emptyForm);
      setControls([{ ...emptyControl }]);
      await reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Compliance frameworks
          </h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Define regulatory standards, jurisdictions, and control requirements.
          </p>
        </div>
        <button type="button" onClick={handleOpen} className={btnPrimary}>
          <PlusIcon className="h-4 w-4" />
          <span>Add framework</span>
        </button>
      </div>

      {pageError && <Alert variant="error">{pageError}</Alert>}

      {items.length > 0 && (
        <div className="relative max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search frameworks..."
            className={`${inputClass} pl-9`}
          />
        </div>
      )}

      {loading ? (
        <PageLoader label="Loading frameworks..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ScaleIcon className="h-5 w-5" />}
          title="No frameworks yet"
          description="Create your first compliance framework and define its mandatory controls."
          action={
            <button type="button" onClick={handleOpen} className={btnPrimary}>
              <PlusIcon className="h-4 w-4" />
              <span>Add framework</span>
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchIcon className="h-5 w-5" />}
          title="No matching frameworks"
          description="Try a different keyword."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((f) => {
            const isExpanded = expandedId === f._id;
            const controlCount = f.controls?.length || 0;
            const summaryMeta = [
              f.authority,
              f.country,
              `${controlCount} ${controlCount === 1 ? "control" : "controls"}`,
            ]
              .filter(Boolean)
              .join(" · ");
            const detailMeta = [
              f.appliesTo?.length ? `Applies to: ${formatAppliesTo(f.appliesTo)}` : null,
              f.industry ? `Industry: ${f.industry}` : null,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div
                key={f._id}
                className="overflow-hidden rounded-xs border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : f._id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-neutral-950 dark:text-white">
                      {f.name}
                    </span>
                    <Badge tone="strong">{f.shortCode}</Badge>
                    <Badge tone="outline">v{f.version}</Badge>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      {summaryMeta}
                    </span>
                  </div>
                  <ChevronDownIcon
                    className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-150 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="border-t border-neutral-200 px-5 py-4 dark:border-neutral-800">
                    {f.description && (
                      <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                        {f.description}
                      </p>
                    )}
                    {detailMeta && (
                      <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                        {detailMeta}
                      </p>
                    )}

                    {f.controls?.length > 0 && (
                      <div className="mt-4 space-y-2.5">
                        {f.controls.map((c) => (
                          <div
                            key={c._id || c.controlId}
                            className="rounded-xs border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-black"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium text-neutral-950 dark:text-neutral-100">
                                {c.controlId} — {c.title}
                              </span>
                              {c.riskLevel && (
                                <Badge tone={RISK_TONES[c.riskLevel] || "neutral"}>
                                  {formatRiskLevel(c.riskLevel)}
                                </Badge>
                              )}
                              {c.mandatory && <Badge tone="outline">Mandatory</Badge>}
                            </div>
                            {(c.requirementText || c.description) && (
                              <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
                                {c.requirementText || c.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={handleClose}
        title="Add framework"
        subtitle="Define framework metadata and one or more compliance controls."
        footer={
          <>
            <button type="button" onClick={handleClose} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" form="framework-form" disabled={saving} className={btnPrimary}>
              {saving && <Spinner size="sm" />}
              <span>{saving ? "Saving..." : "Create framework"}</span>
            </button>
          </>
        }
      >
        <form id="framework-form" onSubmit={submit} className="space-y-5">
          {formError && <Alert variant="error">{formError}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fw-name" className={labelClass}>
                Name<span className="ml-0.5 text-neutral-500">*</span>
              </label>
              <input id="fw-name" required value={form.name} onChange={set("name")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="fw-code" className={labelClass}>
                Short code<span className="ml-0.5 text-neutral-500">*</span>
              </label>
              <input id="fw-code" required value={form.shortCode} onChange={set("shortCode")} placeholder="ISO-13485" className={inputClass} />
            </div>
            <div>
              <label htmlFor="fw-authority" className={labelClass}>
                Authority<span className="ml-0.5 text-neutral-500">*</span>
              </label>
              <input id="fw-authority" required value={form.authority} onChange={set("authority")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="fw-country" className={labelClass}>
                Country<span className="ml-0.5 text-neutral-500">*</span>
              </label>
              <input id="fw-country" required value={form.country} onChange={set("country")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="fw-version" className={labelClass}>
                Version<span className="ml-0.5 text-neutral-500">*</span>
              </label>
              <input id="fw-version" required value={form.version} onChange={set("version")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="fw-industry" className={labelClass}>
                Industry<span className="ml-0.5 text-neutral-500">*</span>
              </label>
              <input id="fw-industry" required value={form.industry} onChange={set("industry")} className={inputClass} />
            </div>
          </div>

          <div>
            <span className={labelClass}>
              Applies to<span className="ml-0.5 text-neutral-500">*</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {APPLIES_TO_OPTIONS.map((opt) => {
                const checked = form.appliesTo.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xs border px-3 py-1.5 text-sm font-medium transition-colors ${
                      checked
                        ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-black"
                        : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-black dark:text-neutral-300 dark:hover:bg-neutral-900"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAppliesTo(opt.value)}
                      className="h-3.5 w-3.5 accent-neutral-900 dark:accent-white"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="fw-desc" className={labelClass}>
              Description<span className="ml-0.5 text-neutral-500">*</span>
            </label>
            <textarea id="fw-desc" rows={3} required value={form.description} onChange={set("description")} className={inputClass} />
          </div>

          <div className="border-t border-neutral-200 pt-5 dark:border-neutral-800">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-500">
                Controls
              </h3>
              <button
                type="button"
                onClick={() => setControls((c) => [...c, { ...emptyControl }])}
                className="inline-flex items-center gap-1 rounded-xs border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-900"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Add control</span>
              </button>
            </div>

            <div className="space-y-4">
              {controls.map((c, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-xs border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-black"
                >
                  <div className="grid gap-3 sm:grid-cols-[1fr_2fr_1fr]">
                    <div>
                      <label className={labelClass}>
                        Control ID<span className="ml-0.5 text-neutral-500">*</span>
                      </label>
                      <input required value={c.controlId} onChange={(e) => setControl(i, "controlId", e.target.value)} placeholder="CTRL-01" className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>
                        Title<span className="ml-0.5 text-neutral-500">*</span>
                      </label>
                      <input required value={c.title} onChange={(e) => setControl(i, "title", e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Risk</label>
                      <select value={c.riskLevel} onChange={(e) => setControl(i, "riskLevel", e.target.value)} className={inputClass}>
                        {FRAMEWORK_RISKS.map((r) => (
                          <option key={r.value} value={r.value}>{r.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Requirement text</label>
                    <textarea rows={2} value={c.requirementText} onChange={(e) => setControl(i, "requirementText", e.target.value)} className={inputClass} />
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <input value={c.description} onChange={(e) => setControl(i, "description", e.target.value)} className={inputClass} />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label className={labelClass}>Tags (comma separated)</label>
                      <input value={c.tags} onChange={(e) => setControl(i, "tags", e.target.value)} placeholder="security, audit" className={inputClass} />
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:pb-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                        <input
                          type="checkbox"
                          checked={c.mandatory}
                          onChange={(e) => setControl(i, "mandatory", e.target.checked)}
                          className="h-4 w-4 accent-neutral-900 dark:accent-white"
                        />
                        <span>Mandatory</span>
                      </label>
                      <button
                        type="button"
                        aria-label="Remove control"
                        disabled={controls.length === 1}
                        onClick={() => setControls((x) => x.filter((_, idx) => idx !== i))}
                        className="rounded-xs p-2 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-neutral-900 dark:hover:text-white"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Frameworks;
