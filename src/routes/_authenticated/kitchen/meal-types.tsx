import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '@/components/table/DataTable'
import { recipeQueries } from '@/queries/recipeQueries'
import type { MealType } from '@/types'

export const Route = createFileRoute('/_authenticated/kitchen/meal-types')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(recipeQueries.mealTypes()),
  component: MealTypesPage,
})

const colHelper = createColumnHelper<MealType>()

const mealTypeColumns = [
  colHelper.accessor('type', { 
    header: 'Meal Type', 
    cell: (info) => <span style={{ fontWeight: 600 }}>{info.getValue()}</span>
  }),
  colHelper.accessor('count', { 
    header: 'Recipe Count', 
    cell: (info) => <span style={{ fontWeight: 700, color: '#10b981' }}>{info.getValue()}</span>
  }),
  colHelper.display({
    id: 'actions', header: 'Action',
    cell: ({ row }) => (
      <Link
        to='/kitchen/recipes'
        search={{ mealType: row.original.type }}
        style={{ color: '#6366f1', fontWeight: 600, fontSize: '0.85rem' }}
      >
        View Recipes →
      </Link>
    ),
  }),
]

function MealTypesPage() {
  const { data: mealTypes = [], isPending } = useQuery(recipeQueries.mealTypes())
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Meal Types</h1>
      <DataTable data={mealTypes} columns={mealTypeColumns} isLoading={isPending} />
    </div>
  )
}