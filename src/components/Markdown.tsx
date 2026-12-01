import { Typography } from '@mantine/core';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useT } from '../lib/i18n';
import { asset } from '../lib/url';
import { Fold } from './Fold';
import { SmartLink } from './SmartLink';
import classes from './Markdown.module.css';

const components: Components = {
  a: ({ href = '', children }) => <SmartLink href={href} c="var(--md-link)">
      {children}
    </SmartLink>,
  img: ({ src, alt }) => <img src={asset(typeof src === 'string' ? src : undefined)} alt={alt ?? ''} loading="lazy" />,
};

/**
 * Renders editor-written Markdown with site link handling and typography.
 * With `fold`, only the first paragraph shows, and the rest opens with "Read more".
 */
export function Markdown({ children, onDark, fold }: { children?: string; onDark?: boolean; fold?: boolean }) {
  const t = useT();
  if (!children) return null;
  const [first, ...rest] = fold ? children.trim().split(/\n\s*\n/) : [children];
  const render = (text: string) => (
    <Typography className={classes.root} data-on-dark={onDark || undefined}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </Typography>
  );
  if (!rest.length) return render(children);
  return (
    <>
      {render(first)}
      <Fold show={t('readMore')} hide={t('showLess')} onDark={onDark}>
        {render(rest.join('\n\n'))}
      </Fold>
    </>
  );
}
