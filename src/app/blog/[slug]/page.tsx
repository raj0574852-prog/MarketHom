import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import CTASection from '@/components/home/CTASection';
import { getPublishedPostBySlug } from '@/lib/blog/posts';
import { Metadata } from 'next';
import { CANONICAL_SITE_URL } from '@/lib/constants';
import { generateAutoKeywords } from '@/lib/blog/keywords';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

function safeIsoDate(d?: string): string {
  if (!d) return new Date().toISOString();
  try {
    const parsed = new Date(d);
    return isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
  } catch {
    return new Date().toISOString();
  }
}

export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  try {
    const { slug } = await params;
    const post = await getPublishedPostBySlug(slug);

    if (!post) {
      return {
        title: 'Article Not Found | EducationHom',
        description: 'The requested article could not be located.'
      };
    }

    const canonicalUrl = post.canonicalUrl && String(post.canonicalUrl).trim().length > 0
      ? String(post.canonicalUrl).trim()
      : `${CANONICAL_SITE_URL}/blog/${post.slug}`;

    const effectiveKeywords = (post.keywords && post.keywords.includes('education hom'))
      ? post.keywords.trim()
      : generateAutoKeywords({
          title: post.title,
          category: post.category,
          excerpt: post.excerpt,
          content: post.content
        });

    const keywordsArray = effectiveKeywords
      .split(',')
      .map((k: string) => k.trim())
      .filter(Boolean);

    const robots = `${post.noIndex ? 'noindex' : 'index'}, ${post.noFollow ? 'nofollow' : 'follow'}`;

    return {
      title: post.metaTitle || `${post.title} | EducationHom`,
      description: post.metaDescription || post.excerpt,
      keywords: keywordsArray && keywordsArray.length > 0 ? keywordsArray : undefined,
      publisher: 'EducationHom',
      robots,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: post.metaTitle || post.title,
        description: post.metaDescription || post.excerpt || '',
        url: canonicalUrl,
        siteName: 'EducationHom',
        images: post.featuredImage ? [post.featuredImage] : ['/og-image.png'],
        locale: 'en_US',
        type: 'article',
        publishedTime: post.date,
        modifiedTime: post.date,
        authors: [post.author || 'EducationHom']
      },
      twitter: {
        card: 'summary_large_image',
        title: post.metaTitle || post.title,
        description: post.metaDescription || post.excerpt || '',
        images: post.featuredImage ? [post.featuredImage] : ['/og-image.png']
      }
    };
  } catch {
    return {
      title: 'Article | EducationHom',
      description: 'Expert digital marketing advice and guides.'
    };
  }
}

export default async function BlogPostPage({ params }: Props) {
  try {
    const { slug } = await params;
    const post = await getPublishedPostBySlug(slug);

    if (!post) {
      return (
        <div className="pt-40 pb-20 text-center container-custom min-h-[60vh] flex flex-col items-center justify-center">
          <span className="text-6xl mb-4">🔍</span>
          <h1 className="text-4xl font-bold mb-4 text-white">Article Not Found</h1>
          <p className="text-[hsl(215,20%,60%)] mb-8 max-w-md">
            The requested article &quot;<span className="text-white">{slug}</span>&quot; could not be located. It may have been renamed or removed.
          </p>
          <Link href="/blog" className="btn-primary">Back to Blog</Link>
        </div>
      );
    }

    const canonicalUrl = post.canonicalUrl && String(post.canonicalUrl).trim().length > 0
      ? String(post.canonicalUrl).trim()
      : `${CANONICAL_SITE_URL}/blog/${post.slug}`;

    const effectiveKeywords = (post.keywords && post.keywords.includes('education hom'))
      ? post.keywords.trim()
      : generateAutoKeywords({
          title: post.title,
          category: post.category,
          excerpt: post.excerpt,
          content: post.content
        });

    const keywordsArray = effectiveKeywords
      .split(',')
      .map((k: string) => k.trim())
      .filter(Boolean);

    const robotsDirective = `${post.noIndex ? 'noindex' : 'index'}, ${post.noFollow ? 'nofollow' : 'follow'}`;

    const jsonLdArticle = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.metaDescription || post.excerpt || '',
      image: post.featuredImage || 'https://www.educationhom.com/og-image.png',
      datePublished: safeIsoDate(post.date),
      dateModified: safeIsoDate(post.date),
      ...(keywordsArray.length > 0 ? { keywords: keywordsArray.join(', ') } : {}),
      author: {
        '@type': 'Person',
        name: post.author || 'EducationHom Expert',
        jobTitle: post.authorRole || 'Senior Strategist'
      },
      publisher: {
        '@id': 'https://www.educationhom.com/#organization'
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl
      },
    };

    const authorInitials = post.author
      ? post.author.split(' ').filter(Boolean).map((n: string) => n[0]).join('').slice(0, 3)
      : 'EH';

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdArticle).replace(/</g, '\\u003c') }}
        />

        <article className="pt-32 pb-20 relative overflow-hidden bg-[hsl(222,47%,7%)]">
          <div className="container-custom relative z-10">
            <Breadcrumbs items={[{ label: 'Blog', href: '/blog' }, { label: post.category || 'Article' }]} />
            
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                 <div className="text-6xl mb-6">{post.icon || '📝'}</div>
                 <span className="badge mb-6">{post.category || 'Insights'}</span>

                 {/* Robots Directive Badge */}
                 {(post.noIndex || post.noFollow) && (
                   <div className="mb-4 flex items-center justify-center gap-2">
                     <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-mono font-bold">
                       SEO Meta Robots: {robotsDirective}
                     </span>
                   </div>
                 )}

                 <h1 className="text-4xl md:text-6xl font-black mb-8 leading-tight text-white">{post.title}</h1>
                 
                 <div className="flex items-center justify-center gap-6 py-8 border-y border-[hsl(215,25%,22%)]/40">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-[hsl(217,91%,54%)] flex items-center justify-center font-bold text-white">
                          {authorInitials}
                       </div>
                       <div className="text-left">
                          <div className="text-sm font-bold text-white">{post.author || 'EducationHom'}</div>
                          <div className="text-[10px] text-[hsl(215,20%,50%)] uppercase tracking-widest font-bold">
                            {post.authorRole || 'Expert Strategist'}
                          </div>
                       </div>
                    </div>
                    <div className="h-10 w-px bg-[hsl(215,25%,22%)]/40" />
                    <div className="text-left">
                       <div className="text-xs font-bold text-white">{post.date || 'Recently published'}</div>
                       <div className="text-[10px] text-[hsl(215,20%,50%)] uppercase tracking-widest font-bold">{post.readTime || '5 min read'}</div>
                    </div>
                 </div>
              </div>

              {/* Featured Cover Banner Image */}
              {post.featuredImage && (
                <div className="mb-12 rounded-3xl overflow-hidden shadow-2xl border border-[hsl(215,25%,22%)] bg-[hsl(222,47%,8%)] p-2 md:p-4 flex items-center justify-center">
                  <img src={post.featuredImage} alt={post.title} className="w-full h-auto max-h-[700px] object-contain rounded-2xl" />
                </div>
              )}

              <div 
                className="prose-dark max-w-none space-y-6" 
                dangerouslySetInnerHTML={{ __html: post.content || '' }} 
              />

              {keywordsArray.length > 0 && (
                <div className="mt-8 pt-6 border-t border-[hsl(215,25%,22%)]/40 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[hsl(215,20%,50%)] uppercase tracking-wider mr-2">Target Keywords:</span>
                  {keywordsArray.map((kw: string, i: number) => (
                    <span key={i} className="px-3 py-1 rounded-full text-xs font-medium bg-[hsl(215,25%,16%)] text-[hsl(217,91%,75%)] border border-[hsl(215,25%,24%)]">
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
              
              <div className="mt-16 p-8 glass-card border-[hsl(217,91%,54%)]/20 flex flex-col md:flex-row items-center gap-8">
                 <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2 text-white">Want results like these for your business?</h3>
                    <p className="text-sm text-[hsl(215,20%,60%)]">Book a consultation with our agency specialists and start outranking your competitors today.</p>
                 </div>
                 <Link href="/contact" className="btn-primary whitespace-nowrap">Get Free Audit</Link>
              </div>
            </div>
          </div>
        </article>

        <CTASection />
      </>
    );
  } catch (error) {
    console.error('Error rendering blog post page:', error);
    return (
      <div className="pt-40 pb-20 text-center container-custom min-h-[60vh] flex flex-col items-center justify-center">
        <span className="text-6xl mb-4">🔍</span>
        <h1 className="text-4xl font-bold mb-4 text-white">Article Temporarily Unavailable</h1>
        <p className="text-[hsl(215,20%,60%)] mb-8 max-w-md">
          This article is currently reloading. Please return to the blog directory.
        </p>
        <Link href="/blog" className="btn-primary">Browse All Articles</Link>
      </div>
    );
  }
}
