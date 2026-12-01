/** Transforme un document Mongoose (lean) en objet JSON simple pour les composants client. */
export function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}
