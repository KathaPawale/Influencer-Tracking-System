import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, Search, ArrowRight, Newspaper } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { articleService, type Article } from '@/api/articleService';
import { Link } from 'react-router-dom';

const Media = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch articles and categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const { articles: fetchedArticles } = await articleService.getArticles();
        const fetchedCategories = await articleService.getCategories();
        
        setArticles(fetchedArticles);
        setFilteredArticles(fetchedArticles);
        setCategories(['All', ...fetchedCategories]);
      } catch (error) {
        console.error('Error loading articles:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter articles based on category and search query
  useEffect(() => {
    let filtered = articles;

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter((article) => article.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (article) =>
          article.title.toLowerCase().includes(query) ||
          article.excerpt.toLowerCase().includes(query) ||
          article.author.toLowerCase().includes(query)
      );
    }

    setFilteredArticles(filtered);
  }, [articles, selectedCategory, searchQuery]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="pt-24 sm:pt-32 pb-12 sm:pb-16 border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="badge-accent mb-4 inline-block">Media Center</span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 sm:mb-6">
              Founder <span className="gradient-text">Articles & Insights</span>
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg px-4">
              Monthly insights, startup stories, and funding strategies from our founding team.
              Learn what it takes to succeed in the startup ecosystem.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-8 sm:py-12 border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6 sm:space-y-8">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 sm:px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                    selectedCategory === category
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-foreground hover:bg-secondary/80'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <Newspaper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Loading articles...</p>
              </div>
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <Newspaper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No articles found. Try adjusting your filters.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-8 sm:space-y-12">
              {/* Featured Article (first one) */}
              {filteredArticles.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <div className="grid md:grid-cols-2 gap-6 sm:gap-8 p-6 sm:p-8">
                    {filteredArticles[0].featured_image && (
                      <div className="flex-shrink-0 h-80 md:h-auto rounded-lg overflow-hidden">
                        <img
                          src={filteredArticles[0].featured_image}
                          alt={filteredArticles[0].title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <span className="badge-primary text-xs font-semibold">
                            {filteredArticles[0].category}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {filteredArticles[0].read_time} min read
                          </span>
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-3 sm:mb-4">
                          {filteredArticles[0].title}
                        </h2>
                        <p className="text-muted-foreground text-sm sm:text-base mb-4 sm:mb-6">
                          {filteredArticles[0].excerpt}
                        </p>
                      </div>
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-3 pt-4 border-t border-border">
                          {filteredArticles[0].author_image && (
                            <img
                              src={filteredArticles[0].author_image}
                              alt={filteredArticles[0].author}
                              className="h-10 w-10 rounded-full"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-sm text-foreground">
                              {filteredArticles[0].author}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {filteredArticles[0].author_title}
                            </p>
                          </div>
                          <span className="ml-auto text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(filteredArticles[0].published_date)}
                          </span>
                        </div>
                        <Link
                          to={`/media/${filteredArticles[0].slug}`}
                          className="inline-flex items-center gap-2 text-primary hover:gap-3 transition-all duration-300 font-semibold group"
                        >
                          Read Full Article
                          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Other Articles Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {filteredArticles.slice(1).map((article, index) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (index + 1) * 0.1 }}
                    className="glass-card flex flex-col h-full hover:shadow-xl transition-all duration-300"
                  >
                    {article.featured_image && (
                      <div className="relative h-48 overflow-hidden rounded-t-lg">
                        <img
                          src={article.featured_image}
                          alt={article.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="badge-primary text-xs font-semibold">
                          {article.category}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {article.read_time} min
                        </span>
                      </div>

                      <h3 className="font-display text-lg sm:text-xl font-bold text-foreground mb-2">
                        {article.title}
                      </h3>

                      <p className="text-muted-foreground text-sm mb-4 flex-grow">
                        {article.excerpt}
                      </p>

                      <div className="space-y-3 pt-4 border-t border-border">
                        <div className="flex items-center gap-2">
                          {article.author_image && (
                            <img
                              src={article.author_image}
                              alt={article.author}
                              className="h-8 w-8 rounded-full"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-xs sm:text-sm text-foreground truncate">
                              {article.author}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(article.published_date)}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/media/${article.slug}`}
                          className="inline-flex items-center gap-2 text-primary hover:gap-3 transition-all duration-300 font-semibold text-sm group"
                        >
                          Read More
                          <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Media;
