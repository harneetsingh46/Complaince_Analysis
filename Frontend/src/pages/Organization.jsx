import { useEffect, useMemo, useState } from "react";
import { createCompany, getCompanies, errMsg } from "../ApiClient/api";
import {
  BuildingIcon,
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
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

const empty = {
  legalName: "", dbaName: "", phoneNumber: "", website: "",
  address: { street: "", city: "", state: "", zip: "", country: "" },
  primaryContact: { name: "", email: "" },
  identifiers: { cin: "", gstin: "", pan: "", cdsco: "", fdafei: "", dunNumber: "" },
};

const IDENTIFIER_LABELS = {
  cin: "CIN",
  gstin: "GSTIN",
  pan: "PAN",
  cdsco: "CDSCO",
  fdafei: "FDA FEI",
  dunNumber: "D-U-N-S",
};

const normalizeUrl = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

const Organization = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    try {
      setPageError("");
      setCompanies(await getCompanies());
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
        const list = await getCompanies();
        if (active) setCompanies(list);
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
    if (!q) return companies;
    return companies.filter((c) =>
      [c.dbaName, c.legalName, c.address?.city, c.address?.country, c.primaryContact?.name]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q)),
    );
  }, [companies, query]);

  const handleOpen = () => {
    setFormError("");
    setOpen(true);
  };

  const handleClose = () => {
    setFormError("");
    setOpen(false);
  };

  const set = (key, value, group) =>
    setForm((f) => (group ? { ...f, [group]: { ...f[group], [key]: value } } : { ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createCompany(form);
      setOpen(false);
      setForm(empty);
      await reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const renderField = (label, key, group, props = {}) => {
    const id = `org-${group || "root"}-${key}`;
    return (
      <div>
        <label htmlFor={id} className={labelClass}>
          {label}
          {props.required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
        <input
          id={id}
          value={group ? form[group][key] : form[key]}
          onChange={(e) => set(key, e.target.value, group)}
          className={inputClass}
          {...props}
        />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Organizations
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage registered legal entities, contacts, and regulatory identifiers.
          </p>
        </div>
        <button type="button" onClick={handleOpen} className={btnPrimary}>
          <PlusIcon className="h-4 w-4" />
          <span>Add organization</span>
        </button>
      </div>

      {pageError && <Alert variant="error">{pageError}</Alert>}

      {companies.length > 0 && (
        <div className="relative max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search organizations..."
            className={`${inputClass} pl-10`}
          />
        </div>
      )}

      {loading ? (
        <PageLoader label="Loading organizations..." />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={<BuildingIcon className="h-6 w-6" />}
          title="No organizations yet"
          description="Register your first company to start cataloging products and tracking regulatory compliance."
          action={
            <button type="button" onClick={handleOpen} className={btnPrimary}>
              <PlusIcon className="h-4 w-4" />
              <span>Add organization</span>
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchIcon className="h-6 w-6" />}
          title="No matching organizations"
          description="Try adjusting your search query."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const location = [c.address?.city, c.address?.state, c.address?.country].filter(Boolean).join(", ");
            const contact = [c.primaryContact?.name, c.primaryContact?.email].filter(Boolean).join(" · ");
            const identifiers = Object.entries(IDENTIFIER_LABELS)
              .map(([key, label]) => [label, c.identifiers?.[key]])
              .filter(([, val]) => Boolean(val));

            return (
              <div
                key={c._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <BuildingIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                      {c.dbaName}
                    </h3>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {c.legalName}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {location && (
                    <div className="flex items-start gap-2">
                      <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>{location}</span>
                    </div>
                  )}
                  {contact && (
                    <div className="flex items-start gap-2">
                      <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span className="break-words">{contact}</span>
                    </div>
                  )}
                  {c.phoneNumber && (
                    <div className="flex items-center gap-2">
                      <PhoneIcon className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{c.phoneNumber}</span>
                    </div>
                  )}
                  {c.website && (
                    <div className="flex items-center gap-2">
                      <ExternalLinkIcon className="h-4 w-4 shrink-0 text-indigo-500" />
                      <a
                        href={normalizeUrl(c.website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {c.website}
                      </a>
                    </div>
                  )}
                </div>

                {identifiers.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    {identifiers.map(([label, val]) => (
                      <Badge key={label} tone="neutral">
                        {label}: {val}
                      </Badge>
                    ))}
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
        title="Add organization"
        subtitle="Enter company details, contact info, and optional regulatory identifiers."
        footer={
          <>
            <button type="button" onClick={handleClose} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" form="org-form" disabled={saving} className={btnPrimary}>
              {saving && <Spinner size="sm" className="border-white border-t-transparent" />}
              <span>{saving ? "Saving..." : "Create organization"}</span>
            </button>
          </>
        }
      >
        <form id="org-form" onSubmit={submit} className="space-y-6">
          {formError && <Alert variant="error">{formError}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            {renderField("Legal name", "legalName", null, { required: true, placeholder: "Acme Healthcare Pvt. Ltd." })}
            {renderField("DBA name", "dbaName", null, { required: true, placeholder: "Acme Health" })}
            {renderField("Phone", "phoneNumber", null, { required: true, type: "tel", placeholder: "+1 (555) 000-0000" })}
            {renderField("Website", "website", null, { required: true, placeholder: "https://example.com" })}
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Address
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {renderField("Street", "street", "address")}
              {renderField("City", "city", "address")}
              {renderField("State", "state", "address")}
              {renderField("ZIP / Postal code", "zip", "address")}
              {renderField("Country", "country", "address")}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Primary contact
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {renderField("Name", "name", "primaryContact")}
              {renderField("Email", "email", "primaryContact", { type: "email" })}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Identifiers (optional)
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {renderField("CIN", "cin", "identifiers")}
              {renderField("GSTIN", "gstin", "identifiers")}
              {renderField("PAN", "pan", "identifiers")}
              {renderField("CDSCO", "cdsco", "identifiers")}
              {renderField("FDA FEI", "fdafei", "identifiers")}
              {renderField("D-U-N-S", "dunNumber", "identifiers")}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Organization;
