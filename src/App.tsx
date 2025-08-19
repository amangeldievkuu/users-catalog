import { useState } from 'react'
import { Filters } from './components/Filters'
import { UserTable } from './components/UserTable'
import { useInfiniteUsers } from './hooks/useInfiniteUsers'
import type { Filters as FiltersType } from './types'

const initialFilters: FiltersType = {}

export default function App() {
  const [filters, setFilters] = useState<FiltersType>(initialFilters)
  const { items, loading, error, endRef, isFetchingMore } = useInfiniteUsers(filters)

  return (
    <div style={{ maxWidth: 1000, margin: '24px auto', padding: '0 16px' }}>
      <h1>User Catalog</h1>
      <Filters initial={initialFilters} onChange={setFilters} onReset={() => setFilters({})} />

      {error && <div style={{ color: 'crimson' }}>Error: {error.message}</div>}
      {items.length === 0 && loading && <div>Loading…</div>}
      {items.length > 0 && <UserTable users={items} />}

      <div ref={endRef} style={{ height: 1 }} />
      {isFetchingMore && <div style={{ padding: 12, textAlign: 'center' }}>Loading more…</div>}
      {!loading && items.length === 0 && !error && <div>No results</div>}
    </div>
  )
}
