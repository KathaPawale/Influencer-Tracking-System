import { supabase } from '@/integrations/supabase/client';

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  author_title: string;
  author_image?: string;
  featured_image?: string;
  category: string;
  published_date: string;
  updated_date?: string;
  read_time: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const articleService = {
  // Get all published articles
  async getArticles(limit?: number, offset?: number) {
    let query = supabase
      .from('articles')
      .select('*', { count: 'exact' })
      .eq('is_published', true)
      .order('published_date', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }
    if (offset) {
      query = query.range(offset, offset + (limit || 10) - 1);
    }

    const { data, error, count } = await query;
    if (error) throw error;
    return { articles: data || [], total: count || 0 };
  },

  // Get article by slug
  async getArticleBySlug(slug: string) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (error) throw error;
    return data;
  },

  // Get articles by category
  async getArticlesByCategory(category: string, limit?: number) {
    let query = supabase
      .from('articles')
      .select('*')
      .eq('category', category)
      .eq('is_published', true)
      .order('published_date', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  // Get articles by author
  async getArticlesByAuthor(author: string) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('author', author)
      .eq('is_published', true)
      .order('published_date', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get recent articles
  async getRecentArticles(limit: number = 6) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('is_published', true)
      .order('published_date', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // Search articles
  async searchArticles(query: string) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('is_published', true)
      .or(`title.ilike.%${query}%,excerpt.ilike.%${query}%,content.ilike.%${query}%`)
      .order('published_date', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get unique categories
  async getCategories() {
    const { data, error } = await supabase
      .from('articles')
      .select('category')
      .eq('is_published', true)
      .order('category');

    if (error) throw error;
    
    // Remove duplicates
    const unique = [...new Set((data || []).map((item: any) => item.category))];
    return unique;
  },

  // Create article (admin only)
  async createArticle(article: Omit<Article, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('articles')
      .insert([article])
      .select();

    if (error) throw error;
    return data?.[0];
  },

  // Update article (admin only)
  async updateArticle(id: string, updates: Partial<Article>) {
    const { data, error } = await supabase
      .from('articles')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data?.[0];
  },

  // Delete article (admin only)
  async deleteArticle(id: string) {
    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // Subscribe to article changes (real-time)
  subscribeToArticles(callback: (articles: Article[]) => void) {
    const subscription = supabase
      .from('articles')
      .on('*', () => {
        // Refetch articles on any change
        this.getArticles().then(({ articles }) => callback(articles));
      })
      .subscribe();

    return subscription;
  },
};
