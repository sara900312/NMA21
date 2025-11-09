import { supabase } from '@/integrations/supabase/client';

/**
 * Fetches the hero background image URL for a specific page
 * @param pageName - The name of the page (e.g., 'home', 'pricing', 'contact')
 * @returns Promise with the image URL or null if not found
 */
export async function getHeroBackground(pageName: string): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('hero_backgrounds')
      .select('image_url')
      .eq('page_name', pageName)
      .eq('is_active', true)
      .single();

    if (error) {
      console.error(`Error fetching hero background for page "${pageName}":`, error.message);
      return null;
    }

    return data?.image_url || null;
  } catch (error) {
    console.error('Unexpected error fetching hero background:', error);
    return null;
  }
}

/**
 * Updates the hero background image URL for a specific page
 * @param pageName - The name of the page
 * @param imageUrl - The new image URL
 * @returns Promise indicating success or failure
 */
export async function updateHeroBackground(pageName: string, imageUrl: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('hero_backgrounds')
      .update({ image_url: imageUrl, updated_at: new Date().toISOString() })
      .eq('page_name', pageName);

    if (error) {
      console.error(`Error updating hero background for page "${pageName}":`, error.message);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Unexpected error updating hero background:', error);
    return false;
  }
}

/**
 * Fetches all hero backgrounds (useful for admin panels)
 * @returns Promise with array of all hero background records
 */
export async function getAllHeroBackgrounds() {
  try {
    const { data, error } = await supabase
      .from('hero_backgrounds')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching all hero backgrounds:', error.message);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Unexpected error fetching all hero backgrounds:', error);
    return [];
  }
}
