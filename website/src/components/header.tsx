import { ArrowRight, Menu, Moon, Package, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GithubIcon } from '@/components/icons';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { NAV_LINKS, SITE } from '@/data/site';
import {
  applyTheme,
  getPreferredTheme,
  hasSavedTheme,
  saveTheme,
  toggleTheme,
  watchSystemTheme,
  type Theme,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

function Header() {
  // Start with light so the prerendered markup matches the first client render;
  // the inline script in index.html has already applied the real theme class.
  const [theme, setTheme] = useState<Theme>('light');
  const [themeReady, setThemeReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setTheme(getPreferredTheme());
    setThemeReady(true);
  }, []);

  // Keep the document in sync with React state (including OS changes).
  useEffect(() => {
    if (themeReady) applyTheme(theme);
  }, [theme, themeReady]);

  // Follow the OS preference only until the visitor makes an explicit choice.
  useEffect(() => {
    if (!themeReady || hasSavedTheme()) return;
    return watchSystemTheme((next) => setTheme(next));
  }, [theme, themeReady]);

  // Escape closes the mobile menu; growing to desktop hides it too.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onBreakpoint);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onBreakpoint);
    };
  }, [menuOpen]);

  const handleToggleTheme = () => {
    const next = toggleTheme(theme);
    saveTheme(next);
    applyTheme(next);
    setTheme(next);
  };

  const nextThemeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Logo
          imageClassName="size-8 sm:size-9"
          wordmarkClassName="text-[0.9rem] sm:text-[1.02rem]"
        />

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="hidden rounded-full text-muted-foreground hover:text-foreground lg:inline-flex"
          >
            <a
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
              aria-label="View express-beginner-starter on GitHub (opens in a new tab)"
            >
              <GithubIcon className="size-[1.1rem]" />
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden rounded-full px-3 lg:inline-flex"
          >
            <a
              href={SITE.npm}
              target="_blank"
              rel="noreferrer"
              aria-label="View express-beginner-starter on npm (opens in a new tab)"
            >
              <Package aria-hidden="true" />
              npm
            </a>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full text-muted-foreground hover:text-foreground"
            onClick={handleToggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
          >
            {theme === 'dark' ? (
              <Sun aria-hidden="true" className="size-[1.15rem]" />
            ) : (
              <Moon aria-hidden="true" className="size-[1.15rem]" />
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full text-foreground lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </Button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className="absolute inset-x-0 top-full border-b border-border bg-background/95 shadow-lg backdrop-blur-xl lg:hidden"
      >
        <nav aria-label="Mobile" className="container-page flex flex-col gap-1 py-4">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3 py-3 text-base font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {link.label}
            </a>
          ))}

          <div className="mt-3 flex items-center gap-2 border-t border-border pt-4">
            <Button asChild variant="outline" size="sm" className="flex-1 rounded-full">
              <a href={SITE.github} target="_blank" rel="noreferrer">
                <GithubIcon aria-hidden="true" />
                GitHub
              </a>
            </Button>
            <Button asChild variant="outline" size="sm" className="flex-1 rounded-full">
              <a href={SITE.npm} target="_blank" rel="noreferrer">
                <Package aria-hidden="true" />
                npm
              </a>
            </Button>
            <Button asChild size="sm" className={cn('flex-1 rounded-full')}>
              <a href="#builder" onClick={() => setMenuOpen(false)}>
                Builder
                <ArrowRight aria-hidden="true" />
              </a>
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export { Header };
