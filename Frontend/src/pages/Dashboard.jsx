import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCompanies, getFrameworks, getProducts, errMsg } from "../ApiClient/api";
import { useAuth } from "../context/AuthContext";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BuildingIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ClockIcon,
  PackageIcon,
  ScaleIcon,
} from "../components/Icons";
import { Alert, Badge, PageLoader, btnPrimary, btnSecondary } from "../components/ui";
import { formatProductType, getStatusMeta } from "../utils/complianceLabels";

const StatCard = ({ label, value, icon: Icon, to }) => (
  <Link
    to={to}
    className="block rounded-xs border border-neutral-200 bg-white p-5 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:bg-neutral-900"
  >
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{label}</span>
      <Icon className="h-4 w-4 text-neutral-500 dark:text-neutral-500" />
    </div>
    <p className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 tabular-nums dark:text-white">
      {value}
    </p>
  </Link>
);

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [products, companies, frameworks] = await Promise.all([
          getProducts(),
          isAdmin ? Promise.resolve([]) : getCompanies(),
          isAdmin ? getFrameworks() : Promise.resolve([]),
        ]);
        if (active) setData({ products, companies, frameworks });
      } catch (e) {
        if (active) setError(errMsg(e));
      }
    })();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (error) return <Alert variant="error">{error}</Alert>;
  if (!data) return <PageLoader label="Loading dashboard..." />;

  const { products, companies, frameworks } = data;
  const count = (s) => products.filter((p) => (p.complaineStatus || "draft") === s).length;
  const compliantCount = count("complaint");
  const nonCompliantCount = count("non_complaint");
  const pendingCount = count("under_review") + count("draft");
  const avg = products.length
    ? Math.round(products.reduce((sum, p) => sum + (p.complainceScore || 0), 0) / products.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-500">
            Overview
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Welcome back, {user?.username}
          </h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Current snapshot of your compliance workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={isAdmin ? "/frameworks" : "/organization"} className={btnSecondary}>
            {isAdmin ? "Manage frameworks" : "Organizations"}
          </Link>
          <Link to="/reports" className={btnPrimary}>
            <span>View reports</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {isAdmin ? (
          <StatCard label="Frameworks" value={frameworks.length} icon={ScaleIcon} to="/frameworks" />
        ) : (
          <StatCard label="Organizations" value={companies.length} icon={BuildingIcon} to="/organization" />
        )}
        <StatCard label="Products" value={products.length} icon={PackageIcon} to="/products" />
        <StatCard label="Avg. compliance score" value={`${avg}/100`} icon={ChartBarIcon} to="/reports" />
        <StatCard label="Compliant" value={compliantCount} icon={CheckCircleIcon} to="/reports" />
        <StatCard label="Non-compliant" value={nonCompliantCount} icon={AlertCircleIcon} to="/reports" />
        <StatCard label="Under review / draft" value={pendingCount} icon={ClockIcon} to="/reports" />
      </div>

      {/* Recent products snapshot */}
      <div className="rounded-xs border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3.5 dark:border-neutral-800">
          <div>
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Recent products
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Latest cataloged products and their compliance status
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-medium text-neutral-700 underline underline-offset-4 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
          >
            View all
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
            No products added yet.
          </div>
        ) : (
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {products.slice(0, 5).map((p) => {
              const status = getStatusMeta(p.complaineStatus);
              const score = Math.max(0, Math.min(p.complainceScore || 0, 100));
              return (
                <div
                  key={p._id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-100">
                      {p.productName}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {formatProductType(p.productType)}
                      {p.productCode ? ` · ${p.productCode}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={status.tone}>{status.label}</Badge>
                    <span className="w-14 text-right text-xs font-medium text-neutral-600 tabular-nums dark:text-neutral-400">
                      {score}/100
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
