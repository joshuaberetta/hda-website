#!/usr/bin/env python3
"""
Writes the Kobo form behind the site's "Work with us" form
(src/components/sections/ContactSection.tsx), and the function's form.json.

The site's form has fixed fields, listed below. Each becomes one question with
the same name. `page` and `language` are filled in by the site, not the visitor.

  python3 contact-form/build_xlsform.py           # write the xlsx and form.json
  python3 contact-form/build_xlsform.py --check   # fail if either is out of date

After changing the fields, also change ContactSection.tsx, then replace the
form in Kobo with the new file and redeploy it, and redeploy the function
(contact-form/README.md).
"""
import datetime
import json
import pathlib
import sys

import openpyxl

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / 'HDA_website_messages.xlsx'
# The questions and choice codes, for the function: it accepts nothing else.
SPEC = ROOT / 'packages' / 'contact' / 'submit' / 'form.json'
FORM_ID = 'hda_website_messages'
TITLE = 'HDA website messages'

SURVEY = [
    {'type': 'text', 'name': 'name', 'label': 'Name', 'required': 'yes'},
    {'type': 'text', 'name': 'organisation', 'label': 'Organisation'},
    {'type': 'text', 'name': 'email', 'label': 'Email', 'required': 'yes',
     'constraint': r"regex(., '^[^@\s]+@[^@\s]+$')", 'constraint_message': 'An email address'},
    {'type': 'text', 'name': 'message', 'label': 'How can we help?', 'required': 'yes', 'appearance': 'multiline'},
    # Filled in by the site.
    {'type': 'text', 'name': 'page', 'label': 'Sent from page'},
    {'type': 'select_one language', 'name': 'language', 'label': 'Site language'},
]
CHOICES = [
    {'list_name': 'language', 'name': 'en', 'label': 'English'},
    {'list_name': 'language', 'name': 'fr', 'label': 'French'},
    {'list_name': 'language', 'name': 'es', 'label': 'Spanish'},
    {'list_name': 'language', 'name': 'ar', 'label': 'Arabic'},
]

SURVEY_COLS = ['type', 'name', 'label', 'hint', 'required', 'appearance', 'constraint', 'constraint_message']
CHOICE_COLS = ['list_name', 'name', 'label']


def rows():
    return (
        [[r.get(c, '') for c in SURVEY_COLS] for r in SURVEY],
        [[r.get(c, '') for c in CHOICE_COLS] for r in CHOICES],
    )


def spec():
    lists = {}
    for c in CHOICES:
        lists.setdefault(c['list_name'], []).append(c['name'])
    questions = {r['name']: (r['type'].split(' ', 1)[1] if r['type'].startswith('select_one ') else None) for r in SURVEY}
    return json.dumps({'form_id': FORM_ID, 'questions': questions, 'choices': lists}, indent=2) + '\n'


def write():
    SPEC.write_text(spec())
    s_rows, c_rows = rows()
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = 'survey'
    ws.append(SURVEY_COLS)
    for r in s_rows:
        ws.append(r)
    wc = wb.create_sheet('choices')
    wc.append(CHOICE_COLS)
    for r in c_rows:
        wc.append(r)
    st = wb.create_sheet('settings')
    st.append(['form_title', 'form_id', 'version'])
    st.append([TITLE, FORM_ID, datetime.datetime.now().strftime('%Y%m%d%H')])
    wb.save(OUT)


def check():
    """True when the xlsx and form.json match the fields above (the version may differ)."""
    if not OUT.exists() or not SPEC.exists() or SPEC.read_text() != spec():
        return False
    wb = openpyxl.load_workbook(OUT)
    read = lambda ws: [[c if c is not None else '' for c in r] for r in ws.iter_rows(min_row=2, values_only=True)]
    return (read(wb['survey']), read(wb['choices'])) == rows()


if __name__ == '__main__':
    if '--check' in sys.argv:
        if not check():
            sys.exit("The Kobo form or the function's form.json is out of date: run python3 contact-form/build_xlsform.py")
        print(f'{OUT.name} is up to date.')
    else:
        write()
        print(f'Wrote {OUT.name} and form.json: {len(SURVEY)} questions, {len(CHOICES)} choices.')
