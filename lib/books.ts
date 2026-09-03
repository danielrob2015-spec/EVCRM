export type BookRow = { code: string; name: string; territory: string };

export function bookName(books: BookRow[], code: string | null | undefined): string | null {
  if (!code) return null;
  return books.find((b) => b.code === code)?.name ?? code;
}