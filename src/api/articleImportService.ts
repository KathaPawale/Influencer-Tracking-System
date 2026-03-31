/**
 * Article Import Service
 * Fetches and parses articles from URLs
 * Extracts title, content, images, author info automatically
 */

export interface ImportedArticleData {
  title: string;
  excerpt: string;
  content: string;
  author: string;
  author_title?: string;
  featured_image?: string;
  author_image?: string;
  category: string;
  read_time: number;
}

export const articleImportService = {
  /**
   * Fetch and parse article from URL
   */
  async importFromURL(url: string): Promise<ImportedArticleData> {
    try {
      // Use CORS proxy to fetch content
      const corsProxyUrl = 'https://api.allorigins.win/get?url=' + encodeURIComponent(url);
      
      const response = await fetch(corsProxyUrl);
      const data = await response.json();

      if (!data.contents) {
        throw new Error('Failed to fetch article content');
      }

      const htmlContent = data.contents;
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');

      // Extract metadata
      const title = this.extractTitle(doc);
      const excerpt = this.extractExcerpt(doc);
      const author = this.extractAuthor(doc);
      const authorTitle = this.extractAuthorTitle(doc);
      const content = this.extractContent(doc);
      const featuredImage = this.extractFeaturedImage(doc);
      const authorImage = this.extractAuthorImage(doc);
      const readTime = this.calculateReadTime(content);

      return {
        title,
        excerpt,
        content,
        author,
        author_title: authorTitle,
        featured_image: featuredImage,
        author_image: authorImage,
        category: 'General',
        read_time: readTime,
      };
    } catch (error) {
      console.error('Error importing article:', error);
      throw new Error('Failed to import article. Please check the URL and try again.');
    }
  },

  /**
   * Extract title from HTML document
   */
  extractTitle(doc: Document): string {
    // Try different methods to find title
    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
    if (ogTitle) return ogTitle;

    const h1 = doc.querySelector('h1')?.textContent;
    if (h1) return h1;

    const titleTag = doc.querySelector('title')?.textContent;
    if (titleTag) return titleTag.split('|')[0].trim();

    return 'Imported Article';
  },

  /**
   * Extract excerpt from HTML document
   */
  extractExcerpt(doc: Document): string {
    // Try Open Graph description
    const ogDescription = doc.querySelector('meta[property="og:description"]')?.getAttribute('content');
    if (ogDescription) return ogDescription;

    // Try meta description
    const metaDescription = doc.querySelector('meta[name="description"]')?.getAttribute('content');
    if (metaDescription) return metaDescription;

    // Try first paragraph
    const firstP = doc.querySelector('p')?.textContent;
    if (firstP) return firstP.substring(0, 200) + '...';

    return 'Article imported from external source';
  },

  /**
   * Extract main content from HTML document
   */
  extractContent(doc: Document): string {
    // Try to find article/main content area
    const article = doc.querySelector('article');
    const main = doc.querySelector('main');
    const content = doc.querySelector('[class*="content"]');
    const post = doc.querySelector('[class*="post"]');

    let contentElement = article || main || content || post;

    if (!contentElement) {
      // Fallback to body
      contentElement = doc.body;
    }

    // Get HTML content and clean it
    let html = contentElement?.innerHTML || '';

    // Remove script and style tags
    html = html.replace(/<script[^>]*>.*?<\/script>/gi, '');
    html = html.replace(/<style[^>]*>.*?<\/style>/gi, '');
    html = html.replace(/<nav[^>]*>.*?<\/nav>/gi, '');
    html = html.replace(/<header[^>]*>.*?<\/header>/gi, '');
    html = html.replace(/<footer[^>]*>.*?<\/footer>/gi, '');

    // Remove multiple spaces
    html = html.replace(/\s+/g, ' ');

    // Clean up HTML
    html = html
      .replace(/<img[^>]*>/gi, '') // Remove images for now
      .replace(/<a[^>]*>/gi, '') // Remove links
      .replace(/<\/a>/gi, '')
      .substring(0, 5000); // Limit length

    return `<p>${html}</p>`;
  },

  /**
   * Extract featured image from HTML document
   */
  extractFeaturedImage(doc: Document): string | undefined {
    // Try Open Graph image
    const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');
    if (ogImage) return ogImage;

    // Try Twitter card image
    const twitterImage = doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content');
    if (twitterImage) return twitterImage;

    // Try first img tag
    const firstImg = doc.querySelector('img')?.getAttribute('src');
    if (firstImg) return this.resolveImageUrl(firstImg);

    return undefined;
  },

  /**
   * Extract author name from HTML document
   */
  extractAuthor(doc: Document): string {
    // Try author meta tag
    const authorMeta = doc.querySelector('meta[name="author"]')?.getAttribute('content');
    if (authorMeta) return authorMeta;

    // Try Open Graph article author
    const ogAuthor = doc.querySelector('meta[property="article:author"]')?.getAttribute('content');
    if (ogAuthor) return ogAuthor;

    // Try common author selectors
    const authorElement = doc.querySelector('[class*="author"]');
    if (authorElement) return authorElement.textContent?.trim() || 'Unknown Author';

    return 'Unknown Author';
  },

  /**
   * Extract author title/role from HTML document
   */
  extractAuthorTitle(doc: Document): string | undefined {
    const bylineElement = doc.querySelector('[class*="byline"]');
    if (bylineElement) return bylineElement.textContent?.trim();

    const authorRoleElement = doc.querySelector('[class*="role"]');
    if (authorRoleElement) return authorRoleElement.textContent?.trim();

    return undefined;
  },

  /**
   * Extract author image/avatar from HTML document
   */
  extractAuthorImage(doc: Document): string | undefined {
    // Look for author avatar
    const avatar = doc.querySelector('[class*="avatar"]');
    if (avatar) {
      const img = avatar.querySelector('img');
      if (img) return img.getAttribute('src');
    }

    // Look for author image
    const authorImg = doc.querySelector('[class*="author"] img');
    if (authorImg) return authorImg.getAttribute('src');

    return undefined;
  },

  /**
   * Calculate estimated read time
   */
  calculateReadTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    const readTime = Math.ceil(wordCount / wordsPerMinute);
    return Math.max(1, readTime);
  },

  /**
   * Resolve relative image URLs to absolute
   */
  resolveImageUrl(url: string, baseUrl?: string): string {
    if (url.startsWith('http')) return url;
    if (url.startsWith('/')) return (baseUrl || 'https://') + url;
    return url;
  },

  /**
   * Validate URL
   */
  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },
};

export default articleImportService;
