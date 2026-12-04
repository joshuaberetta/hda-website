// Every ar translation, as one chunk that only ar visitors download.
export default import.meta.glob<Record<string, unknown>>('/content/**/*.ar.{md,yml}', { query: '?data', import: 'default', eager: true });
