import { ShieldCheckIcon } from "../components/Icons";

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-black">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-neutral-500 sm:flex-row sm:px-6 lg:px-8 dark:text-neutral-500">
        <div className="flex items-center gap-2 font-medium text-neutral-700 dark:text-neutral-300">
          <ShieldCheckIcon className="h-4 w-4" />
          <span>Compliance Analysis</span>
        </div>
        <p>Regulatory compliance workspace for organizations, products, and frameworks.</p>
      </div>
    </footer>
  );
};

export default Footer;
