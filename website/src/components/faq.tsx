import { ArrowUpRight, MessageCircleQuestion } from 'lucide-react';
import { InlineText } from '@/components/inline-code';
import { SectionHeading } from '@/components/section-heading';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { FAQ_ITEMS, SITE } from '@/data/site';

function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 py-20 sm:py-24 lg:py-28">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionHeading
              id="faq-heading"
              eyebrow="Questions"
              title="Answers before you run the command."
              description="The small print about runtimes, databases, auth and the tests that ship with the project."
            />

            <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-xs">
              <span className="tone-green flex size-10 items-center justify-center rounded-xl">
                <MessageCircleQuestion aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-4 text-sm font-semibold text-foreground">Something still unclear?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Open an issue on GitHub with the command you ran and what happened. It is the
                fastest way to get a fix into the next release.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-4 rounded-full">
                <a href={SITE.issues} target="_blank" rel="noreferrer">
                  Ask on GitHub
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card px-5 shadow-sm sm:px-7">
            <Accordion type="single" collapsible defaultValue={FAQ_ITEMS[0]?.id}>
              {FAQ_ITEMS.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger className="py-5 text-[0.98rem] sm:text-base">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent forceMount className="pr-0 text-sm leading-relaxed sm:pr-8">
                    <InlineText text={item.answer} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}

export { Faq };
