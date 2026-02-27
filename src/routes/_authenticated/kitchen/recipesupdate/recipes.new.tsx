import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { createRecipe, checkRecipeNameExists } from '@/api/recipes'
import { recipeQueries } from '@/queries/recipeQueries'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

export const Route = createFileRoute('/_authenticated/kitchen/recipesupdate/recipes/new')({
  component: AddRecipePage,
})

const recipeSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  prepTimeMinutes: z.number().min(1, 'Prep time must be at least 1 minute'),
  cookTimeMinutes: z.number().min(1, 'Cook time must be at least 1 minute'),
  servings: z.number().min(1, 'Servings must be at least 1'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  cuisine: z.string().min(1, 'Cuisine is required'),
  caloriesPerServing: z.number().min(1, 'Calories must be at least 1'),
  ingredients: z.string().min(10, 'Enter at least one ingredient (comma-separated)'),
  instructions: z.string().min(20, 'Enter cooking instructions'),
  mealType: z.string().min(1, 'Meal type is required'),
})

// Reusable field wrapper component
function FieldWrapper({ label, children, errors }: { label: string; children: React.ReactNode; errors?: string[] }) {
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <label style={{ display: 'block', marginBottom: 5, fontWeight: 600, fontSize: '0.88rem',color:'white' }}>{label}</label>
      {children}
      {errors?.[0] && <p style={{ color: '#f43f5e', fontSize: 12, marginTop: 4 }}>{errors[0]}</p>}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '0.7rem 0.9rem', background: '#2e4168',
  border: '1px solid #e1e3e6', borderRadius: 6, color: '#dde5f0', fontSize: '0.9rem',
}

function AddRecipePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { token } = useAuth()
  const { addToast } = useToast()

  // Fetch tags and meal types for dropdowns
  const { data: mealTypes } = useQuery(recipeQueries.mealTypes())

  const createMutation = useMutation({
    mutationFn: (data: z.infer<typeof recipeSchema>) => {
      // Transform form data to API format
      const apiData = {
        ...data,
        ingredients: data.ingredients.split(',').map(i => i.trim()).filter(Boolean),
        instructions: data.instructions.split('\n').map(i => i.trim()).filter(Boolean),
        mealType: [data.mealType],
        tags: [data.cuisine, data.difficulty],
      }
      return createRecipe(apiData, token)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      addToast({ type: 'success', message: 'Recipe created successfully!' })
      navigate({ to: '/kitchen/recipesupdate/recipes/new' })
    },
  })


  const form = useForm({
    defaultValues: {
      name: '', prepTimeMinutes: 15, cookTimeMinutes: 30, servings: 4,
      difficulty: 'Easy', cuisine: '', caloriesPerServing: 300,
      ingredients: '', instructions: '', mealType: '',
    },
    validators:{
      onChange:recipeSchema,
    },
    onSubmit: async ({value }) => {
      try {
        await createMutation.mutateAsync({
          ...value,
          difficulty: value.difficulty as 'Easy' | 'Medium' | 'Hard',
        })
      } catch (e) {

        return { error: e instanceof Error ? e.message : 'Server error' }
      }
    },
  })

  return (
    <div style={{ maxWidth: 700 }}>
      <h1 style={{ marginBottom: '2rem' }}>Add Recipe</h1>

      <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}>
        <form.Field
          name="name"
          validators={{
            // Async: runs 600ms after user stops typing — hits real API
            onChangeAsync: async ({ value }) => {
              if (!value || value.length < 3) return undefined
              const exists = await checkRecipeNameExists(value)
              return exists ? 'A recipe with this name already exists' : undefined
            },
            onChangeAsyncDebounceMs: 600,
          }}
          children={(field) => (
            <FieldWrapper label="Recipe Name *" errors={field.state.meta.errors.map(e=>typeof e==='string'? e: e?.message ?? String(e))}>
              <input style={inputStyle} value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              {field.state.meta.isValidating && <p style={{ color: '#566071', fontSize: 12 }}>Checking for duplicates...</p>}
            </FieldWrapper>
          )}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Prep Time */}
          <form.Field name="prepTimeMinutes" children={(field) => (
            <FieldWrapper label="Prep Time (min) *" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
              <input type="number" style={inputStyle} value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.valueAsNumber)}
              />
            </FieldWrapper>
          )} />

          {/* Cook Time */}
          <form.Field name="cookTimeMinutes" children={(field) => (
            <FieldWrapper label="Cook Time (min) *" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
              <input type="number" style={inputStyle} value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.valueAsNumber)}
              />
            </FieldWrapper>
          )} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {/* Servings */}
          <form.Field name="servings" children={(field) => (
            <FieldWrapper label="Servings *" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
              <input type="number" style={inputStyle} value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.valueAsNumber)}
              />
            </FieldWrapper>
          )} />
          {/* Difficulty */}
          <form.Field name="difficulty" children={(field) => (
            <FieldWrapper label="Difficulty *" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
              <select style={inputStyle} value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value as 'Easy'|'Medium'|'Hard' )}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </FieldWrapper>
          )} />

          <form.Field name="caloriesPerServing" children={(field) => (
            <FieldWrapper label="Calories/Serving *" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
              <input type="number" style={inputStyle} value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.valueAsNumber)}
              />
            </FieldWrapper>
          )} />
        </div>

        <form.Field name="cuisine" children={(field) => (
          <FieldWrapper label="Cuisine *" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
            <input style={inputStyle} value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="e.g., Italian, Asian, Mexican"
            />
          </FieldWrapper>
        )} />

        {/* Meal Type */}
        <form.Field name="mealType" children={(field) => (
          <FieldWrapper label="Meal Type *" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
            <select style={inputStyle} value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            >
              <option value="">-- Select meal type --</option>
              {mealTypes?.map(mt => (
                <option key={mt.type} value={mt.type}>{mt.type}</option>
              ))}
            </select>
          </FieldWrapper>
        )} />

        {/* Ingredients */}
        <form.Field name="ingredients" children={(field) => (
          <FieldWrapper label="Ingredients * (comma-separated)" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
            <textarea rows={3} style={{ ...inputStyle, resize: 'vertical' }}
              value={field.state.value} onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Pizza dough, Tomato sauce, Mozzarella cheese, Basil..."
            />
          </FieldWrapper>
        )} />

        {/* Instructions */}
        <form.Field name="instructions" children={(field) => (
          <FieldWrapper label="Instructions * (one step per line)" errors={field.state.meta.errors.map(e=>e?.message ?? String(e))}> 
            <textarea rows={5} style={{ ...inputStyle, resize: 'vertical' }}
              value={field.state.value} onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Preheat oven to 475°F...&#10;Roll out dough...&#10;Add toppings..."
            />
          </FieldWrapper>
        )} />

        <form.Subscribe
          selector={(s) => [s.canSubmit, s.isSubmitting, s.errors]}
          children={([canSubmit, isSubmitting]) => (
            <div>
              {/* {String(errors).length > 0 && (
                <p style={{ color: '#f43f5e', marginBottom: 12 }}>{Array.isArray(errors) ? errors.join(','):''}</p>
              )} */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" disabled={!canSubmit as boolean}
                  style={{ padding: '0.7rem 1.5rem', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
                >
                  {isSubmitting as boolean ? 'Creating...' : 'Create Recipe'}
                </button>
                <button type="button" onClick={() => navigate({ to: '/kitchen/recipesupdate/recipes/new' })}
                  style={{ padding: '0.7rem 1.5rem', background: '#141923', border: '1px solid #1f2839', color: '#dde5f0', borderRadius: 8, cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        />
      </form>
    </div>
  )
}
