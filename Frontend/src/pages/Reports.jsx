import { useEffect, useMemo, useState } from "react";
import { getProducts, errMsg } from "../ApiClient/api";
import {
  RISK_TONES,
  formatProductType,
  formatRiskLevel,
  getStatusMeta,
} from "../utils/complianceLabels";
import { ChartBarIcon, SearchIcon } from "../components/Icons";
import { Alert, Badge, EmptyState, PageLoader, inputClass } from "../components/ui";

// The backend has no report endpoint yet, so this summarizes /product/get-product.
// When you add one (e.g. GET /report/:productId), call it from here.
const Reports = () => {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    getProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch((e) => {
        if (active) setError(errMsg(e));
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!products) return [];
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.productName, formatProductType(p.productType), p.regulatory?.riskCategory]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q)),
    );
  }, [products, query]);

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!products) return <PageLoader label="Loading compliance report..." />;

  const avgScore = products.length
    ? Math.round(products.reduce((sum, p) => sum + (p.complainceScore || 0), 0) / products.length)
    : 0;
  const compliant = products.filter((p) => p.complaineStatus === "complaint").length;
  const nonCompliant = products.filter((p) => p.complaineStatus === "non_complaint").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Compliance report
          </h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Portfolio-wide view of product risk categories, review statuses, and readiness scores.
          </p>
        </div>

        {products.length > 0 && (
          <div className="relative w-full sm:w-64">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter products..."
              className={`${inputClass} pl-9`}
            />
          </div>
        )}
      </div>

      {products.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xs border border-neutral-200 bg-white px-4 py-3.5 dark:border-neutral-800 dark:bg-neutral-950">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Average score</p>
            <p className="mt-1 text-xl font-semibold text-neutral-950 tabular-nums dark:text-white">
              {avgScore}/100
            </p>
          </div>
          <div className="rounded-xs border border-neutral-200 bg-white px-4 py-3.5 dark:border-neutral-800 dark:bg-neutral-950">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Compliant products</p>
            <p className="mt-1 text-xl font-semibold text-neutral-950 tabular-nums dark:text-white">
              {compliant}
            </p>
          </div>
          <div className="rounded-xs border border-neutral-200 bg-white px-4 py-3.5 dark:border-neutral-800 dark:bg-neutral-950">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Non-compliant products</p>
            <p className="mt-1 text-xl font-semibold text-neutral-950 tabular-nums dark:text-white">
              {nonCompliant}
            </p>
          </div>
        </div>
      )}

      {products.length === 0 ? (
        <EmptyState
          icon={<ChartBarIcon className="h-5 w-5" />}
          title="No products to report on yet"
          description="Once products are added, their compliance scores and statuses will be summarized here."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchIcon className="h-5 w-5" />}
          title="No matching records"
          description="Try adjusting your filter term."
        />
      ) : (
        <div className="overflow-hidden rounded-xs border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-left text-sm dark:divide-neutral-800">
              <thead className="bg-neutral-50 text-xs font-medium tracking-wider text-neutral-500 uppercase dark:bg-black dark:text-neutral-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Risk</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="min-w-[200px] px-5 py-3">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {filtered.map((p) => {
                  const status = getStatusMeta(p.complaineStatus);
                  const risk = p.regulatory?.riskCategory;
                  const score = Math.max(0, Math.min(p.complainceScore || 0, 100));

                  return (
                    <tr key={p._id}>
                      <td className="px-5 py-3.5 font-medium text-neutral-950 dark:text-neutral-100">
                        {p.productName}
                      </td>
                      <td className="px-5 py-3.5 text-neutral-600 dark:text-neutral-300">
                        {formatProductType(p.productType)}
                      </td>
                      <td className="px-5 py-3.5">
                        {risk ? (
                          <Badge tone={RISK_TONES[risk] || "neutral"}>
                            {formatRiskLevel(risk)}
                          </Badge>
                        ) : (
                          <span className="text-neutral-400">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-xs bg-neutral-200 dark:bg-neutral-800">
                            <div
                              className="h-full rounded-xs bg-neutral-900 dark:bg-neutral-100"
                              style={{ width: `${score}%` }}
                            />
                          </div>
                          <span className="w-12 text-right text-xs font-medium text-neutral-600 tabular-nums dark:text-neutral-400">
                            {score}/100
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
