import type { Recipe,RecipesResponse,Tag,MealType,Cuisine,Difficulty } from '@/types'

const BASE = 'https://dummyjson.com'

// ── Helper: add auth header ──────────────────────────────────────────────
function authHeaders(token?: string | null) {
  return token
    ? { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
    : { 'Content-Type': 'application/json' }
}

// ── Read ─────────────────────────────────────────────────────────────────
export async function fetchRecipes(params: {
  limit?: number
  skip?: number
  tag?: string
  mealType?: string
  cuisine?: string
  difficulty?: Difficulty
  search?: string
  sortBy?: string
  order?: 'asc' | 'desc'
}): Promise<RecipesResponse> {
  let url = `${BASE}/recipes`
  
  if (params.search) {
    url = `${BASE}/recipes/search?q=${encodeURIComponent(params.search)}`
  } 
  else if (params.tag) {
    url = `${BASE}/recipes/tag/${encodeURIComponent(params.tag)}`
  }
  else if (params.mealType) {
    url = `${BASE}/recipes/meal-type/${encodeURIComponent(params.mealType.toLowerCase())}`
  }

  const qs = new URLSearchParams()
 qs.set('limit', String(params.limit ?? 0))
  if (params.skip) qs.set('skip', String(params.skip))
  if (params.sortBy) qs.set('sortBy', params.sortBy)
  if (params.order) qs.set('order', params.order)

  
  if (qs.toString()) {
    url += url.includes('?') ? `&${qs}` : `?${qs}`
  }

  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch recipes')
  const data: RecipesResponse = await res.json()

  // Client-side filtering for cuisine and difficulty
  let recipes = data.recipes
  if (params.cuisine) {
    recipes = recipes.filter(r => r.cuisine.toLowerCase() === params.cuisine!.toLowerCase())
  }
  if (params.difficulty) {
    recipes = recipes.filter(r => r.difficulty === params.difficulty)
  }

  return { ...data, recipes }
}

export async function fetchRecipe(id: number): Promise<Recipe> {
  const res = await fetch(`${BASE}/recipes/${id}`)
  if (!res.ok) throw new Error(`Recipe ${id} not found`)
  return res.json()
}

// Get all unique tags by fetching all recipes and extracting tags
export async function fetchTags(): Promise<Tag[]> {
  const res = await fetch(`${BASE}/recipes?limit=0`)
  if (!res.ok) throw new Error('Failed to fetch recipes for tags')
  const data: RecipesResponse = await res.json()
  
  const tagMap = new Map<string, number>()
  data.recipes.forEach(recipe => {
    recipe.tags.forEach(tag => {
      tagMap.set(tag, (tagMap.get(tag) || 0) + 1)
    })
  })
  
  return Array.from(tagMap.entries()).map(([name, count]) => ({
    slug: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    count,
    url: `${BASE}/recipes/tag/${encodeURIComponent(name)}`,
  }))
}

// Get all unique meal types
export async function fetchMealTypes(): Promise<MealType[]> {
  const res = await fetch(`${BASE}/recipes?limit=0`)
  if (!res.ok) throw new Error('Failed to fetch recipes for meal types')
  const data: RecipesResponse = await res.json()
  
  const typeMap = new Map<string, number>()
  data.recipes.forEach(recipe => {
    recipe.mealType.forEach(type => {
      typeMap.set(type, (typeMap.get(type) || 0) + 1)
    })
  })
  
  return Array.from(typeMap.entries()).map(([type, count]) => ({
    type,
    count,
    url: `${BASE}/recipes/meal-type/${encodeURIComponent(type.toLowerCase())}`,
  }))
}

// Get all unique cuisines
export async function fetchCuisines(): Promise<Cuisine[]> {
  const res = await fetch(`${BASE}/recipes?limit=0`)
  if (!res.ok) throw new Error('Failed to fetch recipes for cuisines')
  const data: RecipesResponse = await res.json()
  
  const cuisineMap = new Map<string, number>()
  data.recipes.forEach(recipe => {
    cuisineMap.set(recipe.cuisine, (cuisineMap.get(recipe.cuisine) || 0) + 1)
  })
  
  return Array.from(cuisineMap.entries()).map(([name, count]) => ({
    name,
    count,
    url: `${BASE}/recipes?cuisine=${encodeURIComponent(name)}`,
  }))
}

// ── Write ─────────────────────────────────────────────────────────────────
export async function createRecipe(data: Partial<Recipe>, token?: string | null): Promise<Recipe> {
  const res = await fetch(`${BASE}/recipes/add`, {
    method: 'POST', headers: authHeaders(token) as HeadersInit, body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create recipe')
  return res.json()
}

export async function updateRecipe(id: number, data: Partial<Recipe>, token?: string | null): Promise<Recipe> {
  const res = await fetch(`${BASE}/recipes/${id}`, {
    method: 'PUT', headers: authHeaders(token) as HeadersInit, body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update recipe')
  return res.json()
}

export async function deleteRecipe(id: number, token?: string | null): Promise<{ isDeleted: boolean; deletedOn: string }> {
  const res = await fetch(`${BASE}/recipes/${id}`, {
    method: 'DELETE', headers: authHeaders(token) as HeadersInit,
  })
  if (!res.ok) throw new Error('Failed to delete recipe')
  return res.json()
}

// ── Server validation: duplicate check (used by TanStack Form async validator) ──
export async function checkRecipeNameExists(name: string): Promise<boolean> {
  const res = await fetch(`${BASE}/recipes/search?q=${encodeURIComponent(name)}`)
  const data: RecipesResponse = await res.json()
  return data.recipes.some(r => r.name.toLowerCase() === name.toLowerCase())
}