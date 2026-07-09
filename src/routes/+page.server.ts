import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch }) => {
  // SvelteKit allows relative paths here and skips the HTTP overhead on SSR
  const response = await fetch('/api/reservation');
  const result = await response.json();

  return {
    data: result.data
  };
};