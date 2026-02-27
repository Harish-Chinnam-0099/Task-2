import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '@/components/table/DataTable'
import { recipeQueries } from '@/queries/recipeQueries'
import type { Tag } from '@/types'

export const Route = createFileRoute('/_authenticated/kitchen/tags')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(recipeQueries.tags()),
  component: TagsPage,
})

const colHelper = createColumnHelper<Tag>()

const tagColumns = [
  colHelper.accessor('slug', { header: 'Slug', cell: i => i.getValue() }),
  colHelper.accessor('name', { header: 'Tag Name', cell: i => i.getValue() }),
  colHelper.accessor('count', { 
    header: 'Recipe Count', 
    cell: (info) => <span style={{ fontWeight: 700, color: '#6366f1' }}>{info.getValue()}</span>
  }),
  colHelper.display({
    id: 'actions', header: 'Action',
    cell: ({ row }) => (
      <Link
        to='/kitchen/recipes'
        search={{ tag: row.original.name }}
        style={{ color: '#6366f1', fontWeight: 600, fontSize: '0.85rem' }}
      >
        View Recipes →
      </Link>
    ),
  }),
]

function TagsPage() {
  const { data: tags = [], isPending } = useQuery(recipeQueries.tags())
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Recipe Tags</h1>
      <DataTable data={tags} columns={tagColumns} isLoading={isPending} />
    </div>
  )
}