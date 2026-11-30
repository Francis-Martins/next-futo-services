import SearchClient from './SearchClient';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q = '', cat = 'All' } = await searchParams;
  return <SearchClient initialQuery={q} initialCategory={cat} />;
}
