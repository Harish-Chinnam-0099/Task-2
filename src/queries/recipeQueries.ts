import { queryOptions } from '@tanstack/react-query'
import { fetchRecipes, fetchRecipe, fetchTags, fetchMealTypes, fetchCuisines } from '@/api/recipes'

// queryOptions: define once → use in useQuery, loaders, prefetchQuery
// All keys include their params → correct cache isolation

export const recipeQueries = {
  list: (params: { 
    limit?: number; 
    skip?: number; 
    tag?: string; 
    mealType?: string;
    cuisine?: string;
    difficulty?: 'Easy' | 'Medium' | 'Hard';
    search?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
  } = {}) =>
    queryOptions({
      queryKey: ['recipes', params],
      queryFn: () => fetchRecipes(params),
      staleTime: 60_000,
    }),

  detail: (id: number) =>
    queryOptions({
      queryKey: ['recipes', id],
      queryFn: () => fetchRecipe(id),
      enabled: !!id,
    }),

  tags: () =>
    queryOptions({
      queryKey: ['tags'],
      queryFn: fetchTags,
      staleTime: 5 * 60_000, // tags change rarely
    }),

  mealTypes: () =>
    queryOptions({
      queryKey: ['mealTypes'],
      queryFn: fetchMealTypes,
      staleTime: 5 * 60_000,
    }),

  cuisines: () =>
    queryOptions({
      queryKey: ['cuisines'],
      queryFn: fetchCuisines,
      staleTime: 5 * 60_000,
    }),
}