import { ShieldCheckIcon } from "../components/Icons";

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/60 dark:border-slate-800/80 dark:bg-slate-950/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
        <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
          <ShieldCheckIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>Compliance Analysis</span>
        </div>
        <p>Regulatory compliance workspace for organizations, products, and frameworks.</p>
      </div>
    </footer>
  );
};

export default Footer;
