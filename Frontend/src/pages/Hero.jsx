import { Link } from "react-router-dom";
import { ArrowRightIcon, BuildingIcon, ChartBarIcon, ScaleIcon } from "../components/Icons";
import { btnPrimary, btnSecondary } from "../components/ui";

const FEATURES = [
  {
    icon: BuildingIcon,
    title: "Organizations & Products",
    description:
      "Register legal entities, store regulatory identifiers (CIN, GSTIN, CDSCO, FDA FEI), and catalog medical devices, drugs, software, and AI systems.",
  },
  {
    icon: ScaleIcon,
    title: "Regulatory Frameworks",
    description:
      "Author versioned compliance frameworks, mandatory controls, and risk classifications tailored to industries and jurisdictions.",
  },
  {
    icon: ChartBarIcon,
    title: "Compliance Reports",
    description:
      "Monitor product compliance scores, review statuses, and risk categories across your portfolio from one table.",
  },
];

const Hero = () => {
  return (
    <div className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-medium tracking-widest text-neutral-500 uppercase dark:text-neutral-500">
          Regulatory Compliance Workspace
        </p>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white">
          Manage product compliance with clarity.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
          Organize companies, submit regulatory product dossiers, maintain compliance frameworks, and track readiness scores in one structured workspace.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/signup" className={`${btnPrimary} px-5 py-2.5`}>
            <span>Get started</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link to="/signin" className={`${btnSecondary} px-5 py-2.5`}>
            Sign in
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-16 grid max-w-6xl gap-4 border-t border-neutral-200 pt-12 md:grid-cols-3 dark:border-neutral-800">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xs border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950"
          >
            <Icon className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
            <h2 className="mt-4 text-sm font-semibold text-neutral-950 dark:text-white">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Hero;
