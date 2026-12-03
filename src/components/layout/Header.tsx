import { Box, Burger, Button, Container, Drawer, Group, Menu, Stack, UnstyledButton } from '@mantine/core';
import { useDisclosure, useWindowScroll } from '@mantine/hooks';
import { IconChevronDown, IconLanguage } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { LOCALES, type Locale } from '../../lib/content';
import { localeInfo, localePrefix, useContent, useLocale, useT } from '../../lib/i18n';
import { Logo } from '../brand/Logo';
import { trimSlash } from '../../lib/url';
import type { NavItem } from '../../lib/types';
import { isOffsite, linkProps, OffsiteIcon } from '../SmartLink';
import { EditorMenu } from './EditorMenu';
import { rememberLanguage } from './LanguageSuggestion';
import classes from './Header.module.css';

/** A nav item is current when its page is open (anchors on the home page never are). */
function useIsCurrent() {
  const { pathname } = useLocation();
  return (href: string) => !href.includes('#') && href !== '/' && pathname.replace(/\/$/, '') === href;
}

/**
 * Switches language on the same page. A full page load, not a client-side
 * route: each language is its own router basename (/fr, /es) and its own
 * prerendered HTML.
 */
function LanguageMenu() {
  const t = useT();
  const locale = useLocale();
  const { pathname: rawPath, search, hash } = useLocation();
  const pathname = trimSlash(rawPath);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const current = LOCALES.find((l) => l.code === locale)!;
  const href = (code: Locale) =>
    `${base}${localePrefix(code)}${pathname === '/' && localePrefix(code) ? '' : pathname}${search}${hash}` || '/';

  return (
    <Menu position="bottom-end" radius="md" shadow="md">
      <Menu.Target>
        <UnstyledButton className={classes.language} aria-label={`${current.code.toUpperCase()}: ${t('header.language')}, ${current.name}`}>
          <IconLanguage size={18} stroke={1.75} aria-hidden />
          <span lang={current.code}>{current.code.toUpperCase()}</span>
          <IconChevronDown size={14} stroke={2.5} aria-hidden />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown miw={160}>
        {LOCALES.map((l) => (
          <Menu.Item
            key={l.code}
            component="a"
            href={href(l.code)}
            onClick={() => rememberLanguage(l.code)}
            lang={l.code}
            hrefLang={l.code}
            dir={l.dir}
            aria-current={l.code === locale ? 'true' : undefined}
            fw={l.code === locale ? 700 : undefined}
          >
            {l.name}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

/** A menu entry that opens a dropdown of links rather than linking itself. */
function NavDropdown({ item, isCurrent }: { item: Extract<NavItem, { items: unknown[] }>; isCurrent: (href: string) => boolean }) {
  return (
    <Menu trigger="click-hover" position="bottom-start" radius="md" shadow="md" offset={0}>
      <Menu.Target>
        <UnstyledButton className={classes.link} aria-current={item.items.some((l) => isCurrent(l.href)) ? 'page' : undefined}>
          {item.label}
          <IconChevronDown size={14} stroke={2.5} aria-hidden />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown miw={180}>
        {item.items.map((l) => (
          <Menu.Item key={l.href} {...linkProps(l.href)} rightSection={isOffsite(l.href) ? <OffsiteIcon /> : undefined}>
            {l.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

export function Header() {
  const t = useT();
  const { site } = useContent();
  const dir = localeInfo(useLocale()).dir;
  const [opened, { toggle, close }] = useDisclosure(false);
  const isCurrent = useIsCurrent();
  const { pathname, hash } = useLocation();
  // The shadow only shows once the page scrolls. Window state is read after
  // hydration so the prerendered HTML matches.
  const [scroll] = useWindowScroll();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setScrolled(scroll.y > 4), [scroll.y]);
  useEffect(close, [pathname, hash, close]);

  return (
    // The draft banner and the header stick to the top together.
    <div className={classes.top} data-scrolled={scrolled || undefined}>
      {site.banner && (
        <div className={classes.banner} role="note" data-draft-banner>
          <Container size={1280} h="100%">
            <p className={classes.bannerText}>{site.banner}</p>
          </Container>
        </div>
      )}
      <Box component="header" className={classes.header}>
        <Container size={1280} h="100%">
          <Group h="100%" justify="space-between" wrap="nowrap" gap="xl">
            <Link to="/" className={classes.brand} aria-label={t('header.home', { name: site.name })}>
              <Logo />
            </Link>
            <Group component="nav" aria-label={t('header.mainMenu')} visibleFrom="xl" className={classes.nav} wrap="nowrap">
              {site.nav.map((item) =>
                item.items ? (
                  <NavDropdown key={item.label} item={item} isCurrent={isCurrent} />
                ) : (
                  <Link key={item.href} to={item.href} className={classes.link} aria-current={isCurrent(item.href) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                ),
              )}
            </Group>
            <Group gap="sm" wrap="nowrap">
              <EditorMenu />
              <LanguageMenu />
              <Button size="sm" {...linkProps(site.cta.href)} className={classes.cta}>
                {site.cta.label}
              </Button>
              <Burger opened={opened} onClick={toggle} hiddenFrom="xl" size="sm" aria-label={t('header.openMenu')} />
            </Group>
          </Group>
        </Container>

        <Drawer
          opened={opened}
          onClose={close}
          position={dir === 'rtl' ? 'left' : 'right'}
          size={300}
          title={<Logo size={14} />}
          hiddenFrom="xl"
          overlayProps={{ backgroundOpacity: 0.2, blur: 10, color: '#0e2a47' }}
        >
          <Stack component="nav" aria-label={t('header.mainMenu')} gap={4}>
            {site.nav.map((item) =>
              item.items ? (
                <div key={item.label}>
                  <div className={classes.drawerGroup}>{item.label}</div>
                  {item.items.map((l) => (
                    <UnstyledButton key={l.href} {...linkProps(l.href)} className={classes.drawerSubLink} aria-current={isCurrent(l.href) ? 'page' : undefined}>
                      {l.label}
                      {isOffsite(l.href) && <OffsiteIcon />}
                    </UnstyledButton>
                  ))}
                </div>
              ) : (
                <UnstyledButton key={item.href} component={Link} to={item.href} className={classes.drawerLink} aria-current={isCurrent(item.href) ? 'page' : undefined}>
                  {item.label}
                </UnstyledButton>
              ),
            )}
            <Button mt="lg" {...linkProps(site.cta.href)}>
              {site.cta.label}
            </Button>
          </Stack>
        </Drawer>
      </Box>
    </div>
  );
}

