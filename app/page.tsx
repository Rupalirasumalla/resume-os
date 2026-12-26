
import {
  ArrowUpRight,
  FileText,
  Sparkles,
  Target,
  BriefcaseBusiness,
  ChevronRight,
  MoveUpRight,
  WandSparkles,
} from "lucide-react";

const features = [
  {
    number: "01",
    icon: FileText,
    title: "Resume Intelligence",
    description:
      "Understand your resume beyond keywords. Discover strengths, gaps, and opportunities.",
  },
  {
    number: "02",
    icon: Target,
    title: "ATS Optimization",
    description:
      "Align your experience with the role and improve your resume's compatibility.",
  },
  {
    number: "03",
    icon: WandSparkles,
    title: "AI Tailoring",
    description:
      "Transform your existing resume into a targeted application for every opportunity.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-cream text-espresso">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between border-b border-mocha/15 px-4 py-5 sm:px-7 md:px-16">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy text-cream">
            <FileText size={19} />
          </div>
          <span className="text-xl font-semibold tracking-tight">
            resume<span className="text-burgundy">OS.</span>
          </span>
        </div>

        <div className="hidden items-center gap-9 text-sm text-mocha md:flex">
          <a href="#features" className="transition hover:text-burgundy">
            Features
          </a>
          <a href="#process" className="transition hover:text-burgundy">
            How it works
          </a>
          <a href="#about" className="transition hover:text-burgundy">
            About
          </a>
        </div>

        <div className="flex items-center gap-3 whitespace-nowrap sm:gap-4">
          <a href="/login" className="text-sm font-medium text-burgundy hover:underline">
            Log in
          </a>
          <a
            href="/signup"
            className="group flex items-center gap-2 rounded-full bg-burgundy px-4 py-3 text-sm text-cream sm:px-5 transition hover:bg-mocha"
          >
            Get Started
            <ArrowUpRight size={16} />
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative px-7 pb-24 pt-24 md:px-16 md:pb-32 md:pt-36">
        <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-lavender/70 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-burgundy/20 px-4 py-2 text-xs uppercase tracking-[0.18em] text-burgundy">
              <Sparkles size={14} />
              Your career, intelligently tailored
            </div>

            <h1 className="max-w-3xl text-6xl font-medium leading-[1.05] tracking-[-0.055em] md:text-8xl">
              Your next
              <br />
              opportunity
              <br />
              <span className="font-serif italic text-burgundy">
                starts here.
              </span>
            </h1>

            <p className="mt-8 max-w-lg text-base leading-8 text-mocha md:text-lg">
              Stop sending the same resume everywhere. Turn your experience
              into a compelling application tailored to every opportunity.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <a
                href="/signup"
                className="flex items-center gap-3 rounded-full bg-burgundy px-7 py-4 text-sm text-cream transition hover:bg-mocha"
              >
                Build my resume
                <MoveUpRight size={17} />
              </a>

              <a
                href="#features"
                className="flex items-center gap-2 text-sm font-medium text-mocha hover:text-burgundy"
              >
                Explore features
                <ChevronRight size={17} />
              </a>
            </div>

            <div className="mt-16 flex items-center gap-4 border-t border-mocha/20 pt-7">
              <div className="flex -space-x-2">
                <div className="h-9 w-9 rounded-full border-2 border-cream bg-mocha" />
                <div className="h-9 w-9 rounded-full border-2 border-cream bg-lavender" />
                <div className="h-9 w-9 rounded-full border-2 border-cream bg-burgundy" />
              </div>
              <p className="text-xs leading-5 text-mocha">
                Built for ambitious people.
                <br />
                Designed for better opportunities.
              </p>
            </div>
          </div>

          {/* HERO PREVIEW CARD */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-5 rotate-3 rounded-[2rem] bg-lavender/80" />

            <div className="relative rounded-[1.8rem] border border-mocha/15 bg-[#FBF8F2] p-7 shadow-2xl shadow-burgundy/10 md:p-9">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.2em] text-mocha">
                  Resume analysis
                </span>
                <span className="rounded-full bg-[#E8E1D5] px-3 py-1 text-[10px] text-burgundy">
                  AI powered
                </span>
              </div>

              <div className="mt-9 border-b border-mocha/15 pb-7">
                <div className="h-3 w-32 rounded-full bg-burgundy/80" />
                <div className="mt-3 h-2 w-48 rounded-full bg-mocha/20" />
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {["EXPERIENCE", "SKILLS", "EDUCATION"].map((item) => (
                    <div key={item}>
                      <p className="text-[8px] tracking-wider text-mocha/70">
                        {item}
                      </p>
                      <div className="mt-2 h-2 rounded-full bg-mocha/20" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Compatibility score</p>
                  <Sparkles size={17} className="text-burgundy" />
                </div>

                <div className="mt-5 flex items-end gap-2">
                  <span className="font-serif text-6xl text-burgundy">92</span>
                  <span className="pb-2 text-sm text-mocha">/100</span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-silver">
                  <div className="h-full w-[92%] rounded-full bg-burgundy" />
                </div>
                <p className="mt-3 text-xs text-mocha">
                  Excellent alignment with your target role.
                </p>
              </div>

              <div className="mt-8 rounded-2xl bg-lavender/60 p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-burgundy">
                  <Sparkles size={15} />
                  AI recommendation
                </div>
                <p className="mt-3 text-xs leading-6 text-mocha">
                  Highlight measurable achievements and strengthen your
                  technical skills section to improve relevance.
                </p>
              </div>

              <div className="mt-7 flex items-center justify-between text-xs text-mocha">
                <span>Resume OS Intelligence</span>
                <ArrowUpRight size={16} />
              </div>
            </div>

            <div className="absolute -right-8 top-24 hidden rounded-xl bg-burgundy px-4 py-3 text-xs text-cream shadow-xl md:block">
              <Sparkles size={14} className="mb-1" />
              Smart insights
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        className="border-t border-mocha/15 bg-[#EFE8DC] px-7 py-24 md:px-16 md:py-32"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-burgundy">
                The intelligence behind your next move
              </p>
              <h2 className="mt-5 max-w-2xl text-4xl leading-tight tracking-tight md:text-6xl">
                More than a resume.
                <br />
                <span className="font-serif italic text-burgundy">
                  A career advantage.
                </span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-mocha">
              Every application deserves more than a quick edit.
              Resume OS brings clarity, precision, and intelligence
              to your career journey.
            </p>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.number}
                  className="group rounded-3xl border border-mocha/15 bg-cream p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-burgundy/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs tracking-widest text-mocha/60">
                      {feature.number}
                    </span>
                    <Icon
                      size={22}
                      className="text-burgundy transition group-hover:scale-110"
                    />
                  </div>

                  <h3 className="mt-16 text-2xl font-medium tracking-tight">
                    {feature.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-mocha">
                    {feature.description}
                  </p>

                  <div className="mt-8 flex items-center justify-between border-t border-mocha/15 pt-5 text-xs text-mocha">
                    Explore capability
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="px-7 py-24 md:px-16 md:py-32">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs uppercase tracking-[0.2em] text-burgundy">
            Simple by design
          </p>
          <h2 className="mt-5 text-4xl tracking-tight md:text-6xl">
            Three steps.
            <br />
            <span className="font-serif italic text-burgundy">
              One smarter application.
            </span>
          </h2>

          <div className="mt-16 grid gap-12 md:grid-cols-3">
            {[
              ["01", "Upload", "Bring your existing resume into Resume OS."],
              ["02", "Analyze", "Add your target job description and discover the gaps."],
              ["03", "Tailor", "Generate a resume aligned with your next opportunity."],
            ].map(([number, title, description]) => (
              <div key={number} className="border-t border-mocha/25 pt-6">
                <span className="text-sm text-burgundy">{number}</span>
                <h3 className="mt-8 text-3xl font-medium">{title}</h3>
                <p className="mt-4 max-w-xs text-sm leading-7 text-mocha">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        id="about"
        className="mx-5 mb-5 rounded-[2rem] bg-burgundy px-7 py-20 text-center text-cream md:mx-10 md:py-28"
      >
        <div className="mx-auto max-w-3xl">
          <BriefcaseBusiness size={30} className="mx-auto text-[#D5B8A4]" />
          <h2 className="mt-8 text-4xl leading-tight md:text-6xl">
            Your experience deserves
            <br />
            <span className="font-serif italic text-[#D5B8A4]">
              to be seen.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-cream/70">
            Start building applications that communicate your value.
            Your next opportunity begins with one better resume.
          </p>
          <a
            href="/signup"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-cream px-7 py-4 text-sm font-medium text-burgundy transition hover:bg-lavender"
          >
            Get started
            <ArrowUpRight size={17} />
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="flex flex-col justify-between gap-4 px-7 py-8 text-xs text-mocha md:flex-row md:px-16">
        <span className="font-semibold tracking-tight">
          resume<span className="text-burgundy">OS.</span>
        </span>
        <span>Designed for the next chapter of your career.</span>
        <span>© 2026 Resume OS</span>
      </footer>
    </main>
  );
}
