export interface Migration {
  /** Must be unique and increase by one per migration. Stored in PRAGMA user_version. */
  version: number;
  name: string;
  /** SQL executed inside one transaction. */
  up: string;
}
