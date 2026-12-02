import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BuildingIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from "../components/Icons";

const FEATURES = [
  {
    icon: BuildingIcon,
    accent: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
    title: "Organizations & Products",
    description:
      "Register legal entities, track regulatory identifiers (CIN, GSTIN, CDSCO, FDA FEI), and catalog medical devices, drugs, software, and AI systems.",
  },
  {
    icon: ScaleIcon,
    accent: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    title: "Regulatory Frameworks",
    description:
      "Author versioned compliance frameworks, mandatory controls, and risk classifications tailored to industries and jurisdictions.",
  },
  {
    icon: ChartBarIcon,
    accent: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    title: "Compliance Reports",
    description:
      "Monitor product compliance scores, review workflows, and risk categories across your entire portfolio in real time.",
  },
];

const HIGHLIGHTS = [
  "Role-based workspace for admins & organizations",
  "Structured product dossiers & approval tracking",
  "Clear readiness scoring & status visibility",
];

const Hero = () => {
  return (
    <div className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Subtle background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 -z-10 mx-auto h-72 max-w-3xl rounded-full bg-gradient-to-r from-indigo-500/15 via-sky-500/15 to-emerald-500/15 blur-3xl dark:from-indigo-500/20 dark:via-sky-500/15 dark:to-emerald-500/15"
      />

      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800/80 dark:bg-indigo-950/60 dark:text-indigo-300">
          <ShieldCheckIcon className="h-4 w-4" />
          <span>Regulatory Compliance Platform</span>
        </div>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
          Manage product compliance{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-sky-400">
            with clarity
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
          Organize companies, submit regulatory product dossiers, maintain compliance frameworks, and monitor readiness scores from a single modern workspace.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/signup"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 sm:w-auto dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <span>Get started</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            to="/signin"
            className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Sign in
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
          {HIGHLIGHTS.map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5">
              <CheckCircleIcon className="h-4 w-4 text-emerald-500" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-16 grid max-w-6xl gap-6 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, accent, title, description }) => (
          <div
            key={title}
            className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
          >
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Hero;
