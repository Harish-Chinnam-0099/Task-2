import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { recipeQueries } from '@/queries/recipeQueries'
import { updateRecipe } from '@/api/recipes'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Difficulty} from '@/types'

export const Route = createFileRoute('/_authenticated/kitchen/recipesupdate/recipes/$id')({
  loader: ({ context: { queryClient }, params: { id } }) =>
    // Prefetch recipe before page renders
    queryClient.ensureQueryData(recipeQueries.detail(Number(id))),
    
  component: EditRecipePage,
})

function EditRecipePage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { token } = useAuth()
  const { addToast } = useToast()

  // Data was pre-fetched by loader — this hits the cache instantly
  const { data: recipe } = useQuery(recipeQueries.detail(Number(id)))

  const updateMutation = useMutation({
    mutationFn: (data: typeof form.state.values) =>
      updateRecipe(Number(id), {
        ...data,
        ingredients: data.ingredients.split(',').map(i => i.trim()).filter(Boolean),
        instructions: data.instructions.split('\n').map(i => i.trim()).filter(Boolean),
      }, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      addToast({ type: 'success', message: 'Recipe updated!' })
      navigate({ to: '/kitchen/recipesupdate/recipes/new' })
    },
    onError: (e:any) => addToast({ type: 'error', message: e.message }),
  })
  const form = useForm({
    // defaultValues comes from the pre-fetched recipe
    defaultValues: {
      name: recipe?.name ?? '',
      prepTimeMinutes: recipe?.prepTimeMinutes ?? 15,
      cookTimeMinutes: recipe?.cookTimeMinutes ?? 30,
      servings: recipe?.servings ?? 4,
      difficulty: recipe?.difficulty ?? 'Easy',
      cuisine: recipe?.cuisine ?? '',
      caloriesPerServing: recipe?.caloriesPerServing ?? 300,
      ingredients: recipe?.ingredients.join(', ') ?? '',
      instructions: recipe?.instructions.join('\n') ?? '',
    },
    onSubmit: async ({ value }) => {
      try { await updateMutation.mutateAsync(value) }
      catch (e) { return { error: e instanceof Error ? e.message : 'Update failed' } }
    },
  })

  if (!recipe) return <p>Loading recipe...</p>

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: '2rem' }}>
        <img src={recipe.image} style={{ width: 80, height: 80, borderRadius: 12, objectFit: 'cover' }} />
        <h1>Edit: {recipe.name}</h1>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}>
        {[
          { name: 'name', label: 'Recipe Name', type: 'text' },
          { name: 'prepTimeMinutes', label: 'Prep Time (min)', type: 'number' },
          { name: 'cookTimeMinutes', label: 'Cook Time (min)', type: 'number' },
          { name: 'servings', label: 'Servings', type: 'number' },
          { name: 'caloriesPerServing', label: 'Calories/Serving', type: 'number' },
        ].map(({ name, label, type }) => (
          <form.Field key={name} name={name as any} children={(field) => (
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 600,color:'white'}}>{label}</label>
              <input type={type}
                value={field.state.value as any}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(
                  type === 'number' ? e.target.valueAsNumber : e.target.value as any
                )}
                style={{ width: '100%', padding: '0.7rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0' }}
              />
            </div>
          )} />
        ))}

        <form.Field name="difficulty" children={(field) => (
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 600,color:'white'}}>Difficulty</label>
            <select value={field.state.value} onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value as Difficulty)}
              style={{ width: '100%', padding: '0.7rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0' }}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        )} />

        <form.Field name="cuisine" children={(field) => (
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 600 ,color:'white'}}>Cuisine</label>
            <input value={field.state.value} onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              style={{ width: '100%', padding: '0.7rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0' }}
            />
          </div>
        )} />

        <form.Field name="ingredients" children={(field) => (
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 600,color:'white' }}>Ingredients (comma-separated)</label>
            <textarea rows={3} value={field.state.value} onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              style={{ width: '100%', padding: '0.7rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0', resize: 'vertical' }}
            />
          </div>
        )} />

        <form.Field name="instructions" children={(field) => (
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 600,color:'white' }}>Instructions (one per line)</label>
            <textarea rows={5} value={field.state.value} onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              style={{ width: '100%', padding: '0.7rem', background: '#141923', border: '1px solid #1f2839', borderRadius: 6, color: '#dde5f0', resize: 'vertical' }}
            />
          </div>
        )} />

        <form.Subscribe
          selector={(s) => [s.canSubmit, s.isSubmitting]}
          children={([canSubmit, isSubmitting]) => (
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" disabled={!canSubmit as boolean}
                style={{ padding: '0.7rem 1.5rem', background: '#10b981', color: '#000', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
              >
                {isSubmitting as boolean ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => navigate({ to: '/kitchen/recipesupdate/recipes/new' })}
                style={{ padding: '0.7rem 1.25rem', background: '#141923', border: '1px solid #1f2839', color: '#dde5f0', borderRadius: 8, cursor: 'pointer' }}
              >Cancel</button>
            </div>
          )}
        />z
      </form>
    </div>
  )
}
