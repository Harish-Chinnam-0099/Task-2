import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createColumnHelper } from '@tanstack/react-table'
import { z } from 'zod'
import { DataTable } from '@/components/table/DataTable'
import { recipeQueries } from '@/queries/recipeQueries'
import { deleteRecipe } from '@/api/recipes'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Recipe,Difficulty } from '@/types'
import { useMemo } from 'react'

// ── 1. Define search params schema (Zod) ────────────────────────────────
const searchSchema = z.object({
  tag: z.string().optional(),
  mealType: z.string().optional(),
  cuisine: z.string().optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional().catch(undefined),
  q: z.string().optional(),
  sortBy: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
//   page:  z.coerce.number().int().min(0).optional().default(0), 
// limit: z.coerce.number().int().min(1).optional().default(10),

})

export const Route = createFileRoute('/_authenticated/kitchen/recipes')({
  // validateSearch: parse + type URL search params
  validateSearch: (search) => searchSchema.parse(search),
  component: RecipesPage,
})

// ── 2. Column definitions ───────────────────────────────────────────────
const colHelper = createColumnHelper<Recipe>()

function useRecipeColumns(onDelete: (id: number) => void) {
  const navigate = useNavigate()
  return useMemo(() => [
    colHelper.accessor('id', { header: 'ID', cell: i => i.getValue(), enableSorting: true }),
    colHelper.accessor('image', {
      header: 'Image', enableSorting: false,
      cell: (info) => (
        <img src={info.getValue()} alt="" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8 }} />
      ),
    }),
    colHelper.accessor('name', { header: 'Name', cell: i => i.getValue() }),
    colHelper.accessor('cuisine', { header: 'Cuisine', cell: i => i.getValue() }),
    colHelper.accessor('difficulty', {
      header: 'Difficulty',
      cell: (info) => {
        const val = info.getValue()
        const color = val === 'Easy' ? '#10b981' : val === 'Medium' ? '#f59e0b' : '#f43f5e'
        return <span style={{ color, fontWeight: 600 }}>{val}</span>
      },
    }),
    colHelper.accessor('prepTimeMinutes', {
      header: 'Prep',
      cell: (info) => `${info.getValue()} min`,
    }),
    colHelper.accessor('cookTimeMinutes', {
      header: 'Cook',
      cell: (info) => `${info.getValue()} min`,
    }),
    colHelper.accessor('rating', {
      header: 'Rating',
      cell: (info) => `⭐ ${info.getValue().toFixed(1)}`,
    }),
    colHelper.accessor('mealType', {
      header: 'Meal Type',
      cell: (info) => info.getValue().join(', '),
    }),
    // ── Row Action Menu ────────────────────────────────────────────────
    colHelper.display({
      id: 'actions', header: 'Actions', enableSorting: false,
      cell: ({ row }) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={() => navigate({ to: '/kitchen/recipesupdate/recipes/$id', params: { id: String(row.original.id) },from:'/kitchen/recipes' })}
            style={{ padding: '0.3rem 0.7rem', background: 'rgba(99,102,241,.15)', border: '1px solid rgba(99,102,241,.3)', borderRadius: 5, color: '#6366f1', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
          >Edit</button>
          <button
            onClick={() => {
              if (confirm(`Delete "${row.original.name}"?`)) onDelete(row.original.id)
            }}
            style={{ padding: '0.3rem 0.7rem', background: 'rgba(244,63,94,.12)', border: '1px solid rgba(244,63,94,.3)', borderRadius: 5, color: '#f43f5e', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
          >Delete</button>
        </div>
      ),
    }),
  ], [navigate, onDelete])
}

// ── 3. Page component ───────────────────────────────────────────────────
function RecipesPage() {
  const { tag, mealType, cuisine, difficulty, q, sortBy, order } = Route.useSearch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { token } = useAuth()
  const { addToast } = useToast()

  // Fetch recipes — params come from URL search state
  const { data, isPending, isFetching } = useQuery(
    recipeQueries.list({ tag, mealType, cuisine, difficulty, search: q, sortBy, order })
  )

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteRecipe(id, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      addToast({ type: 'success', message: 'Recipe deleted successfully' })
    },
    onError: () => addToast({ type: 'error', message: 'Failed to delete recipe' }),
  })

  const columns = useRecipeColumns((id) => deleteMutation.mutate(id))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1>Recipes {isFetching && <span style={{ fontSize: 13, color: '#566071' }}>(refreshing...)</span>}</h1>
        <Link to="/kitchen/recipesupdate/recipes/new"
          style={{ padding: '0.6rem 1.25rem', background: '#6366f1', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: '0.88rem' }}
        >
          + Add Recipe
        </Link>
      </div>

      {/* URL-driven filters — kept in search params */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          placeholder="Search recipes..."
          defaultValue={q}
          onChange={(e) => navigate({to:'.', search: (prev) => ({ ...prev, q: e.target.value || undefined }) })}
          style={{ padding: '0.55rem 0.9rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0', flex: 1, minWidth: 180 }}
        />
        <select
          value={difficulty || ''}
          onChange={(e) => navigate({to:'.', search: (prev) => ({ ...prev, difficulty: (e.target.value as Difficulty) || undefined,page:0,}) })}
          style={{ padding: '0.55rem 0.9rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0', minWidth: 120 }}
        >
          <option value="">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <select
          value={cuisine || ''}
          onChange={(e) => navigate({to:'.', search: (prev) => ({ ...prev, cuisine: e.target.value ? String(e.target.value): undefined }) })}
          style={{ padding: '0.55rem 0.9rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0', minWidth: 140 }}
        >
          <option value="">All Cuisines</option>
          {/* These would be populated from API in a real app */}
          <option value="Italian">Italian</option>
          <option value="Asian">Asian</option>
          <option value="American">American</option>
          <option value="Mexican">Mexican</option>
          <option value="Indian">Indian</option>
          <option value="Pakistani">Pakistani</option>
          <option value="Japanese">Japanese</option>
          <option value="Mediterranean">Mediterranean</option>
        </select>
      </div>

      {/* Active filters display */}
      {(tag || mealType) && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {tag && (
            <span style={{ padding: '0.3rem 0.7rem', background: 'rgba(99,102,241,.15)', borderRadius: 4, color: '#6366f1', fontSize: 12 }}>
              Tag: {tag} <button onClick={() => navigate({to:'.', search: (prev) => ({ ...prev, tag: undefined }) })} style={{ marginLeft: 4, background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer' }}>×</button>
            </span>
          )}
          {mealType && (
            <span style={{ padding: '0.3rem 0.7rem', background: 'rgba(16,185,129,.15)', borderRadius: 4, color: '#10b981', fontSize: 12 }}>
              Meal: {mealType} <button onClick={() => navigate({to:'.', search: (prev) => ({ ...prev, mealType: undefined }) })} style={{ marginLeft: 4, background: 'none', border: 'none', color: '#10b981', cursor: 'pointer' }}>×</button>
            </span>
          )}
        </div>
      )}

      <DataTable
        data={data?.recipes || []}
        columns={columns}
        isLoading={isPending}
        rowCount={data?.recipes.length || 0}
      />
    </div>
  )
}
