// Every fr translation, as one chunk that only fr visitors download.
export default import.meta.glob<Record<string, unknown>>('/content/**/*.fr.{md,yml}', { query: '?data', import: 'default', eager: true });
