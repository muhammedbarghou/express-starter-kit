import { Database, FlaskConical, KeyRound, Package, Wrench, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Card } from '@/components/ui/card';
import { FEATURES, type AccentTone, type Feature } from '@/data/site';
import { cn } from '@/lib/utils';

const ICONS: Record<Feature['icon'], LucideIcon> = {
  zap: Zap,
  database: Database,
  key: KeyRound,
  flask: FlaskConical,
  wrench: Wrench,
  package: Package,
};

const TONES: Record<AccentTone, string> = {
  green: 'tone-green',
  yellow: 'tone-yellow',
  sky: 'tone-sky',
};

function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 py-20 sm:py-24 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="features-heading"
            eyebrow="Batteries included"
            title="Everything a clean Express API needs. Nothing you have to wire yourself."
            description="The generated Express boilerplate is small enough to read in one sitting, and complete enough to run in one command."
          />
          <p className="hidden max-w-[15rem] border-l-2 border-secondary pl-4 font-mono text-xs leading-relaxed text-muted-foreground lg:block">
            Plain JavaScript ES modules. No TypeScript build step, no hidden abstraction layer.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = ICONS[feature.icon];
            return (
              <Card
                key={feature.title}
                className="group relative gap-0 overflow-hidden p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={cn(
                      'flex size-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-rotate-3',
                      TONES[feature.tone]
                    )}
                  >
                    <Icon aria-hidden="true" className="size-[1.4rem]" strokeWidth={2} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-medium tracking-widest text-muted-foreground"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="mt-5 text-[1.08rem] font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 flex-1 text-[0.93rem] leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>

                <p className="mt-5 border-t border-border/80 pt-4 font-mono text-[0.68rem] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                  {feature.detail}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export { Features };
