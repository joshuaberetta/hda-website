import { Menu, UnstyledButton } from '@mantine/core';
import { IconBook, IconChevronDown, IconExternalLink, IconPencil } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useT } from '../../lib/i18n';
import { asset, trimSlash } from '../../lib/url';
import classes from './Header.module.css';

/**
 * Sveltia CMS keeps the signed-in user in localStorage under this key (same
 * origin as the site, as the editor is at /admin/). It holds a token while
 * someone is signed in, and is removed when they sign out.
 */
const CMS_USER_KEY = 'sveltia-cms.user';

/**
 * Whether this browser is signed in to the website editor. Read after
 * hydration, so the prerendered HTML (and every visitor) never shows the menu.
 * It only decides what to show: the editor checks the sign-in itself.
 */
function useSignedInToEditor() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const check = () => {
      try {
        setSignedIn(Boolean(JSON.parse(localStorage.getItem(CMS_USER_KEY) ?? 'null')?.token));
      } catch {
        setSignedIn(false);
      }
    };
    check();
    // Signing in or out in the editor's tab updates this one.
    window.addEventListener('storage', check);
    window.addEventListener('focus', check);
    return () => {
      window.removeEventListener('storage', check);
      window.removeEventListener('focus', check);
    };
  }, []);
  return signedIn;
}

/** The editor's address for the page being viewed: / is the "home" page entry, /members is "members". */
function entryFor(pathname: string) {
  const slug = trimSlash(pathname).replace(/^\//, '') || 'home';
  return /^[a-z0-9-]+$/.test(slug) && slug !== '404' ? `/admin/#/collections/pages/entries/${slug}` : '/admin/';
}

/** "Editor" menu in the header, only for people signed in to the website editor. */
export function EditorMenu() {
  const t = useT();
  const { pathname } = useLocation();
  if (!useSignedInToEditor()) return null;
  return (
    <Menu position="bottom-end" radius="md" shadow="md">
      <Menu.Target>
        <UnstyledButton className={classes.language} aria-label={t('editor.menu')} title={t('editor.menu')} data-editor-menu>
          {/* Icon only: the header has no room for another label at the widths the full menu shows. */}
          <IconPencil size={18} stroke={1.75} aria-hidden />
          <IconChevronDown size={14} stroke={2.5} aria-hidden />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown miw={200}>
        <Menu.Item component="a" href={asset(entryFor(pathname))} leftSection={<IconPencil size={16} stroke={1.75} />}>
          {t('editor.editPage')}
        </Menu.Item>
        <Menu.Item component="a" href={asset('/admin/')} leftSection={<IconExternalLink size={16} stroke={1.75} />}>
          {t('editor.open')}
        </Menu.Item>
        <Menu.Item component="a" href={asset('/admin/manual/')} leftSection={<IconBook size={16} stroke={1.75} />}>
          {t('editor.manual')}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
