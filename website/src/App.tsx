import { useState } from 'react';
import { CliDemo } from '@/components/cli-demo';
import { CommandBuilder } from '@/components/command-builder';
import { DatabaseAuth } from '@/components/database-auth';
import { Faq } from '@/components/faq';
import { Features } from '@/components/features';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { Hero } from '@/components/hero';
import { QuickStart } from '@/components/quick-start';
import { WhatYouGet } from '@/components/what-you-get';
import { DEFAULT_OPTIONS, type BuilderOptions } from '@/lib/command';

function App() {
  // One source of truth: the builder edits these options and What You Get previews them.
  const [options, setOptions] = useState<BuilderOptions>(DEFAULT_OPTIONS);

  return (
    <div id="top" className="relative min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-on-primary focus:shadow-lg"
      >
        Skip to content
      </a>

      <Header />

      <main id="main">
        <Hero />
        <CliDemo />
        <Features />
        <CommandBuilder options={options} onChange={setOptions} />
        <WhatYouGet options={options} />
        <QuickStart />
        <DatabaseAuth />
        <Faq />
      </main>

      <Footer />
    </div>
  );
}

export default App;
