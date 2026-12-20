import { isNull, type Column } from "drizzle-orm";

// The clinic's "live view" filter. Every list, form select, and dashboard
// tile that reads agents / ailments / therapies should wrap its WHERE with
// this so retired rows stay out of the live surface. The "shelf" view
// (?deleted=1) uses isNotNull instead, inline.
export function activeOnly(column: Column) {
  return isNull(column);
}
