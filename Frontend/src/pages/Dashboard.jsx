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
import { Alert, Badge, PageLoader } from "../components/ui";
import { formatProductType, getStatusMeta } from "../utils/complianceLabels";

const StatCard = ({ label, value, icon: Icon, iconBg, valueClass, to }) => (
  <Link
    to={to}
    className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
  >
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span>
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}>
        <Icon className="h-5 w-5" />
      </span>
    </div>
    <div className="mt-4 flex items-baseline justify-between">
      <p className={`text-3xl font-bold tracking-tight ${valueClass}`}>{value}</p>
      <ArrowRightIcon className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:text-slate-600" />
    </div>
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
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Overview
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.username}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here is the current snapshot of your compliance workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to={isAdmin ? "/frameworks" : "/organization"}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isAdmin ? "Manage frameworks" : "Organizations"}
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <span>View reports</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isAdmin ? (
          <StatCard
            label="Frameworks"
            value={frameworks.length}
            icon={ScaleIcon}
            iconBg="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400"
            valueClass="text-slate-900 dark:text-white"
            to="/frameworks"
          />
        ) : (
          <StatCard
            label="Organizations"
            value={companies.length}
            icon={BuildingIcon}
            iconBg="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400"
            valueClass="text-slate-900 dark:text-white"
            to="/organization"
          />
        )}
        <StatCard
          label="Products"
          value={products.length}
          icon={PackageIcon}
          iconBg="bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
          valueClass="text-slate-900 dark:text-white"
          to="/products"
        />
        <StatCard
          label="Avg. compliance score"
          value={`${avg}/100`}
          icon={ChartBarIcon}
          iconBg="bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400"
          valueClass="text-slate-900 dark:text-white"
          to="/reports"
        />
        <StatCard
          label="Compliant"
          value={compliantCount}
          icon={CheckCircleIcon}
          iconBg="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
          valueClass="text-emerald-600 dark:text-emerald-400"
          to="/reports"
        />
        <StatCard
          label="Non-compliant"
          value={nonCompliantCount}
          icon={AlertCircleIcon}
          iconBg="bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
          valueClass="text-rose-600 dark:text-rose-400"
          to="/reports"
        />
        <StatCard
          label="Under review / draft"
          value={pendingCount}
          icon={ClockIcon}
          iconBg="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
          valueClass="text-amber-600 dark:text-amber-400"
          to="/reports"
        />
      </div>

      {/* Recent products snapshot */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent products
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest cataloged products and their compliance status
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            View all
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No products added yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {products.slice(0, 5).map((p) => {
              const status = getStatusMeta(p.complaineStatus);
              const score = Math.max(0, Math.min(p.complainceScore || 0, 100));
              return (
                <div
                  key={p._id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {p.productName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatProductType(p.productType)}
                      {p.productCode ? ` · ${p.productCode}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={status.tone}>{status.label}</Badge>
                    <span className="w-14 text-right text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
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
