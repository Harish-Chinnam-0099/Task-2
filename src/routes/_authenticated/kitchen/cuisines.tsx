import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '@/components/table/DataTable'
import { recipeQueries } from '@/queries/recipeQueries'
import type { Cuisine } from '@/types'

export const Route = createFileRoute('/_authenticated/kitchen/cuisines')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(recipeQueries.cuisines()),
  component: CuisinesPage,
})

const colHelper = createColumnHelper<Cuisine>()

const cuisineColumns = [
  colHelper.accessor('name', { 
    header: 'Cuisine', 
    cell: (info) => <span style={{ fontWeight: 600 }}>{info.getValue()}</span>
  }),
  colHelper.accessor('count', { 
    header: 'Recipe Count', 
    cell: (info) => <span style={{ fontWeight: 700, color: '#f59e0b' }}>{info.getValue()}</span>
  }),
  colHelper.display({
    id: 'actions', header: 'Action',
    cell: ({ row }) => (
      <Link
        to='/kitchen/recipes'
        search={{ cuisine: row.original.name }}
        style={{ color: '#6366f1', fontWeight: 600, fontSize: '0.85rem' }}
      >
        View Recipes →
      </Link>
    ),
  }),
]

function CuisinesPage() {
  const { data: cuisines = [], isPending } = useQuery(recipeQueries.cuisines())
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Cuisines</h1>
      <DataTable data={cuisines} columns={cuisineColumns} isLoading={isPending} />
    </div>
  )
}