// ── Shared types used across the whole app ──────────────────────────────
export type AuthUser = {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
  token: string
}

export type Recipe = {
  id: number
  name: string
  ingredients: string[]
  instructions: string[]
  prepTimeMinutes: number
  cookTimeMinutes: number
  servings: number
  difficulty: 'Easy' | 'Medium' | 'Hard'
  cuisine: string
  caloriesPerServing: number
  tags: string[]
  userId: number
  image: string
  rating: number
  reviewCount: number
  mealType: string[]
}

export type Tag = {
  slug: string
  name: string
  count: number
  url: string
}

export type MealType = {
  type: string
  count: number
  url: string
}

export type Cuisine = {
  name: string
  count: number
  url: string
}

export type RecipesResponse = {
  recipes: Recipe[]
  total: number
  skip: number
  limit: number
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard'