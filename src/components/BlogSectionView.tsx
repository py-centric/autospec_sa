import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  Gauge,
  Search,
  User,
} from 'lucide-react';
import {
  BlogCategory,
  filterBlogPosts,
  SA_BLOG_CATEGORIES,
  SA_BLOG_POSTS,
  SaBlogPost,
} from '../data/saBlogPosts';
import { VehicleListing } from '../types/vehicle';
import { DetailTab } from './VehicleDetailModal';

interface BlogSectionViewProps {
  posts?: SaBlogPost[];
  vehicles: VehicleListing[];
  initialPostId?: string | null;
  onInspectVehicle: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
}

export function BlogSectionView({
  posts = SA_BLOG_POSTS,
  vehicles,
  initialPostId = null,
  onInspectVehicle,
}: BlogSectionViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(initialPostId);

  useEffect(() => {
    if (initialPostId) {
      setSelectedPostId(initialPostId);
    }
  }, [initialPostId]);

  const filteredPosts = useMemo(
    () => filterBlogPosts(posts, selectedCategory, searchQuery),
    [posts, selectedCategory, searchQuery]
  );

  const activePost = useMemo(
    () => (selectedPostId ? posts.find((p) => p.id === selectedPostId) ?? null : null),
    [posts, selectedPostId]
  );

  const vehicleLookup = useMemo(() => {
    const map = new Map<string, VehicleListing>();
    for (const v of vehicles) {
      map.set(v.id, v);
    }
    return map;
  }, [vehicles]);

  const slugifyCategory = (cat: BlogCategory) =>
    cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  if (activePost) {
    const relatedVehicles = activePost.relatedVehicleIds
      .map((id) => vehicleLookup.get(id))
      .filter((v): v is VehicleListing => Boolean(v));

    return (
      <article
        data-testid="blog-reader-view"
        className="space-y-6 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
      >
        <div className="px-5 sm:px-8 pt-5 sm:pt-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <button
            type="button"
            data-testid="blog-back-btn"
            onClick={() => setSelectedPostId(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Articles</span>
          </button>

          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {activePost.category} · {activePost.publishedDate} · {activePost.readTimeMinutes} min read
          </div>
        </div>

        <div className="px-5 sm:px-8 space-y-4">
          <div className="max-w-3xl space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C93B2B] dark:text-[#EF5340]">
              {activePost.category}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
              {activePost.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {activePost.subtitle}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {activePost.author} ({activePost.authorRole})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {activePost.publishedDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {activePost.readTimeMinutes} min read
              </span>
            </div>
          </div>

          <figure className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
            <div className="aspect-[16/9] max-h-[440px] w-full overflow-hidden">
              <img
                loading="lazy"
                decoding="async"
                src={activePost.coverImageUrl}
                alt={activePost.title}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#0B0E14] border-t border-slate-200 dark:border-slate-800">
              {activePost.coverCaption}
            </figcaption>
          </figure>
        </div>

        <div className="px-5 sm:px-8 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <section className="p-4 sm:p-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Key Engineering Takeaways
              </div>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
                {activePost.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {point}
                  </li>
                ))}
              </ul>
            </section>

            {activePost.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {section.heading}
                </h2>
                {section.calloutMetric && (
                  <div className="px-4 py-3 rounded-md border-l-4 border-[#C93B2B] dark:border-[#EF5340] bg-slate-50 dark:bg-[#0B0E14] font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {section.calloutMetric}
                  </div>
                )}
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <Gauge className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" />
                <span>Featured Vehicles in Directory</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Open the live dyno curve, lap telemetry overlay, and test fuel specs for the models analysed above.
              </p>
              <div className="space-y-2.5">
                {relatedVehicles.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`blog-related-vehicle-${v.id}`}
                    onClick={() => onInspectVehicle(v, 'telemetry')}
                    className="w-full text-left p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] hover:border-[#C93B2B] dark:hover:border-[#EF5340] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340]">
                        {v.year} {v.brand} {v.model}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340] shrink-0" />
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {v.powerKw} kW · {v.performance.zeroTo100Sec !== null ? `${v.performance.zeroTo100Sec.toFixed(1)}s (0-100)` : '0-100 N/A'}
                      {v.nurburgring ? ` · ${v.nurburgring.lapTime}` : ''}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </article>
    );
  }

  const leadPost = filteredPosts[0] ?? null;

  return (
    <div data-testid="blog-section-view" className="space-y-6">
      {/* Editorial Section Header */}
      <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C93B2B] dark:text-[#EF5340]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>AutoSpec SA Editorial Journal</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Automotive News & Insights
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              South African car trends, industry news, Eifel weather impacts on Nordschleife lap telemetry, Highveld 95 RON pump fuel effects, and 0-100-0 braking deep-dives.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              data-testid="blog-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles, fuels, models..."
              aria-label="Search editorial articles"
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter articles by category"
          className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2"
        >
          {SA_BLOG_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                data-testid={`blog-cat-${slugifyCategory(category)}`}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {category}
              </button>
            );
          })}
          <span className="ml-auto font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}
          </span>
        </div>
      </section>

      {filteredPosts.length === 0 ? (
        <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No editorial articles match your search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white cursor-pointer"
          >
            Reset Blog Filters
          </button>
        </div>
      ) : (
        <>
          {/* Lead Editorial Spotlight */}
          {leadPost && selectedCategory === 'All' && !searchQuery.trim() && (
            <section className="grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <div className="lg:col-span-6 aspect-[16/9] lg:aspect-auto lg:min-h-[300px] bg-slate-900 overflow-hidden">
                <img
                  loading="lazy"
                  decoding="async"
                  src={leadPost.coverImageUrl}
                  alt={leadPost.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Featured · {leadPost.category} · {leadPost.readTimeMinutes} min read · {leadPost.author}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                    {leadPost.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {leadPost.excerpt}
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {leadPost.publishedDate}
                  </span>
                  <button
                    type="button"
                    data-testid={`blog-featured-read-${leadPost.id}`}
                    onClick={() => setSelectedPostId(leadPost.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-[#C93B2B] dark:hover:bg-[#EF5340] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Read Full Briefing</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Article Cards Grid */}
          <section
            data-testid="blog-article-grid"
            aria-label="Editorial articles grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="group bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden flex flex-col hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
              >
                <div className="aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {post.category} · {post.readTimeMinutes} min · {post.author}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-[#C93B2B] dark:group-hover:text-[#EF5340] transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {post.publishedDate}
                    </span>
                    <button
                      type="button"
                      data-testid={`blog-card-${post.id}`}
                      onClick={() => setSelectedPostId(post.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
                    >
                      <span>Read Article</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
