export class OidsDataError extends Error {
  constructor(message: string) { super(`OIDS data error: ${message}`); this.name = 'OidsDataError'; }
}
