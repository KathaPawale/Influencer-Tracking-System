-- Articles Table for Founder Articles & Media Section
-- This table stores all founder articles, blog posts, and media content

CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  author VARCHAR(255) NOT NULL,
  author_title VARCHAR(255),
  author_image TEXT,
  featured_image TEXT,
  category VARCHAR(100),
  published_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP,
  read_time INTEGER DEFAULT 5,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_articles_published ON articles(is_published);
CREATE INDEX idx_articles_published_date ON articles(published_date DESC);
CREATE INDEX idx_articles_category ON articles(category);
CREATE INDEX idx_articles_author ON articles(author);
CREATE INDEX idx_articles_slug ON articles(slug);

-- Enable Row-Level Security
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Anyone can view published articles
CREATE POLICY "Anyone can view published articles" ON articles
  FOR SELECT USING (is_published = true);

-- Only authenticated admins can create articles
CREATE POLICY "Admins can create articles" ON articles
  FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Only article authors (admins) can update articles
CREATE POLICY "Admins can update articles" ON articles
  FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Only admins can delete articles
CREATE POLICY "Admins can delete articles" ON articles
  FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');

-- Optional: Sample data for testing
-- Uncomment below to add sample articles
/*
INSERT INTO articles (
  title,
  slug,
  excerpt,
  content,
  author,
  author_title,
  featured_image,
  category,
  published_date,
  read_time,
  is_published
) VALUES (
  'How to Pitch Your Startup to Investors',
  'how-to-pitch-startup-investors',
  'Learn the essential techniques and strategies for crafting a compelling pitch that captures investor attention and secures funding.',
  '<h2>Introduction</h2><p>Your pitch is often the first impression investors get of your startup. In this comprehensive guide, we will walk you through the essential elements of a successful pitch...</p>',
  'Founder Name',
  'Founder & CEO',
  'https://via.placeholder.com/800x400',
  'Fundraising',
  CURRENT_TIMESTAMP,
  8,
  true
);
*/
