import { Button, SimpleGrid, Text, TextInput, Textarea, Title } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { useState, type FormEvent } from 'react';
import { useContent, useLocale, useT } from '../../lib/i18n';
import type { ContactData } from '../../lib/types';
import { Markdown } from '../Markdown';
import { SmartLink } from '../SmartLink';
import { Eyebrow, Tbc } from '../Typography';
import { SectionShell } from './SectionShell';
import classes from './ContactSection.module.css';

// A field people never see (it's hidden): bots fill it in, and the function then stores nothing.
const HONEYPOT = 'website';
const FIELDS = ['name', 'organisation', 'email', 'message'] as const;

/**
 * "Work with us". With `formEndpoint` set in site.yml, the message goes to the
 * contact-form function, which stores it in KoboToolbox; Kobo's REST services
 * email it on (contact-form/README.md). Without one, or if sending fails, it
 * opens the visitor's email app with the message filled in, addressed to
 * site.email, as it also does without JavaScript (the form's mailto: action).
 */
export function ContactSection({ section }: { section: ContactData }) {
  const { site } = useContent();
  const t = useT();
  const locale = useLocale();
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [mailto, setMailto] = useState(`mailto:${site.email}`);
  const endpoint = site.formEndpoint?.trim();
  const inputs = { input: classes.input, label: classes.label };

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? '').trim();
    const subject = t('contact.subject', { from: field('organisation') || field('name') });
    const body = `${field('message')}\n\n${field('name')}\n${field('organisation')}\n${field('email')}`;
    const email = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setMailto(email);
    if (!endpoint) {
      window.location.href = email;
      return;
    }
    setState('sending');
    try {
      // text/plain keeps this a "simple" request, so the browser doesn't send a preflight first.
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({
          ...Object.fromEntries(FIELDS.map((f) => [f, field(f)])),
          page: window.location.pathname,
          language: locale,
          [HONEYPOT]: field(HONEYPOT),
        }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (!res.ok || !out.ok) throw new Error(String(res.status));
      setState('sent');
      form.reset();
    } catch {
      setState('failed');
    }
  }

  return (
    <SectionShell id={section.id} background="dark" labelledBy="contact-h">
      <div className={classes.layout}>
        <div>
          {section.eyebrow && <Eyebrow onDark>{section.eyebrow}</Eyebrow>}
          <Title order={2} id="contact-h" mt="sm">
            {section.title}
          </Title>
          <div className={classes.intro}>
            <Markdown onDark>{section.body}</Markdown>
          </div>
          <Text fz="sm" mt="lg">
            {t('contact.orEmail')}{' '}
            <SmartLink href={`mailto:${site.email}`} c="blue.3">
              {site.email}
            </SmartLink>
            {site.emailConfirmed === false && (
              <>
                {' '}
                <Tbc>{t('contact.addressTbc')}</Tbc>
              </>
            )}
          </Text>
        </div>
        <form onSubmit={send} className={classes.form} action={`mailto:${site.email}`} method="post" encType="text/plain">
          <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
            <TextInput name="name" label={t('contact.name')} required autoComplete="name" classNames={inputs} />
            <TextInput name="organisation" label={t('contact.organisation')} autoComplete="organization" classNames={inputs} />
          </SimpleGrid>
          <TextInput name="email" type="email" label={t('contact.email')} required autoComplete="email" classNames={inputs} />
          <Textarea name="message" label={t('contact.message')} required minRows={4} autosize classNames={inputs} />
          <div className={classes.trap} aria-hidden="true">
            <label>
              Leave this empty
              <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div>
            <Button
              type="submit"
              size="md"
              loading={state === 'sending'}
              rightSection={<IconArrowRight size={17} stroke={2.2} className="rtl-flip" aria-hidden />}
            >
              {t('contact.send')}
            </Button>
            <Text fz="xs" mt="xs">
              {endpoint ? t('contact.storedNote') : t('contact.sendNote')}
            </Text>
            {state === 'sent' && (
              <Text fz="sm" mt="sm" fw={600} role="status" className={classes.status}>
                {t('contact.sent')}
              </Text>
            )}
            {state === 'failed' && (
              <Text fz="sm" mt="sm" fw={600} role="alert" className={classes.status}>
                {t('contact.failed')}{' '}
                <SmartLink href={mailto} c="blue.3">
                  {t('contact.failedEmail')}
                </SmartLink>
              </Text>
            )}
          </div>
        </form>
      </div>
    </SectionShell>
  );
}
