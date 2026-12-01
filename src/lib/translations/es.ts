// Every es translation, as one chunk that only es visitors download.
export default import.meta.glob<Record<string, unknown>>('/content/**/*.es.{md,yml}', { query: '?data', import: 'default', eager: true });
