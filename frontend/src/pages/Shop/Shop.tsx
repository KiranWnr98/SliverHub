import {
  useContext,
  useMemo,
  useState,
} from 'react';

import { useSearchParams } from 'react-router-dom';

import {
  motion,
  useReducedMotion,
} from 'framer-motion';

import {
  Layers3,
  Gem,
  Circle,
  CircleDot,
  Link as LinkIcon,
  Sparkles,
  Footprints,
  Grid2X2,
  List,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import ProductCard from '../../components/ProductCard/ProductCard';
import { ProductContext } from '../../context/ProductContextValue';
import { useProducts } from '../../hooks/useProducts';

import './Shop.css';

// =========================================
// CATEGORY ICONS
// =========================================

const categoryIcons: Record<string, typeof Gem> = {
  anklet: Footprints,
  anklets: Footprints,
  earring: Sparkles,
  earrings: Sparkles,
  bangle: CircleDot,
  bangles: CircleDot,
  necklace: LinkIcon,
  necklaces: LinkIcon,
  bracelet: LinkIcon,
  bracelets: LinkIcon,
  ring: Circle,
  rings: Circle,
  pendant: Gem,
  pendants: Gem,
};

// =========================================
// CATEGORY NAME NORMALIZATION
// =========================================

const categoryAliases: Record<string, string> = {
  earring: 'earrings',
  earings: 'earrings',
  earing: 'earrings',
  necklace: 'necklaces',
  bangle: 'bangles',
  bagles: 'bangles',
  anklet: 'anklets',
  ring: 'rings',
  bracelet: 'bracelets',
  pendant: 'pendants',
};

function normalizeCategory(value: string) {
  const name = value.trim().toLowerCase();

  return categoryAliases[name] ?? name;
}

// =========================================
// SHOP PAGE
// =========================================

export default function Shop() {

  const [searchParams, setSearchParams] =
    useSearchParams();

  const { visibleProducts } = useProducts();

  const productContext = useContext(ProductContext);

  const reduceMotion = useReducedMotion();

  const activeCategories = useMemo(
    () =>
      (productContext?.categories ?? []).filter(
        (item) =>
          item.isActive !== false &&
          item.isDeleted !== true,
      ),
    [productContext?.categories],
  );

  const [viewMode, setViewMode] =
    useState<'grid' | 'list'>('grid');

  const [categoriesExpanded, setCategoriesExpanded] =
    useState(true);

  const category =
    searchParams.get('category') ?? '';

  const search =
    searchParams.get('search')?.trim() ?? '';

  const sort =
    searchParams.get('sort') ?? 'recommended';

  // =========================================
  // CATEGORY OPTIONS
  // =========================================

  const categoryOptions = useMemo(
    () =>
      [...activeCategories]
        .sort(
          (left, right) =>
            (left.sortOrder ?? left.id) -
            (right.sortOrder ?? right.id),
        )
        .map((item) => item.name),
    [activeCategories],
  );

  // =========================================
  // CATEGORY PRODUCT COUNTS
  // =========================================

  const categoryCounts = useMemo(
    () =>
      categoryOptions.map((name) => ({
        name,

        count: visibleProducts.filter(
          (product) =>
            normalizeCategory(product.category) ===
            normalizeCategory(name),
        ).length,
      })),

    [categoryOptions, visibleProducts],
  );

  // =========================================
  // CATEGORY AND SEARCH FILTER
  // =========================================

  const filteredProducts = useMemo(
    () =>
      visibleProducts.filter((product) => {

        const matchesCategory =
          !category ||
          normalizeCategory(product.category) ===
            normalizeCategory(category);

        const searchableText = [
          product.name,
          product.sku ?? '',
          product.category,
          product.description ?? '',
        ]
          .join(' ')
          .toLowerCase();

        return (
          matchesCategory &&
          searchableText.includes(
            search.toLowerCase(),
          )
        );
      }),

    [visibleProducts, category, search],
  );

  // =========================================
  // PRODUCT SORTING
  // =========================================

  const products = useMemo(() => {

    const sorted = [...filteredProducts];

    if (sort === 'price-low') {
      sorted.sort(
        (left, right) =>
          left.price - right.price,
      );
    }

    if (sort === 'price-high') {
      sorted.sort(
        (left, right) =>
          right.price - left.price,
      );
    }

    if (sort === 'name') {
      sorted.sort(
        (left, right) =>
          left.name.localeCompare(right.name),
      );
    }

    return sorted;

  }, [filteredProducts, sort]);

  // =========================================
  // UPDATE URL PARAMETERS
  // =========================================

  const updateQuery = (
    key: string,
    value: string,
  ) => {

    const nextParams =
      new URLSearchParams(searchParams);

    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }

    // Clear previous search when changing category

    if (key === 'category') {
      nextParams.delete('search');
    }

    setSearchParams(nextParams, {
      replace: true,
    });
  };

  // =========================================
  // CLEAR FILTERS
  // =========================================

  const clearFilters = () => {

    const nextParams =
      new URLSearchParams(searchParams);

    nextParams.delete('category');
    nextParams.delete('search');

    setSearchParams(nextParams, {
      replace: true,
    });
  };

  // =========================================
  // ALL CATEGORIES
  // =========================================

  const handleAllCategories = () => {

    clearFilters();

    setCategoriesExpanded(
      (previous) => !previous,
    );
  };

  // =========================================
  // SELECTED CATEGORY COUNT
  // =========================================

  const selectedCategoryCount = category
    ? categoryCounts.find(
        (item) =>
          normalizeCategory(item.name) ===
          normalizeCategory(category),
      )?.count ?? 0
    : visibleProducts.length;

  // =========================================
  // SHOP PAGE UI
  // =========================================

  return (

    <section className="featured-section shop-page">

      {/* PAGE HEADING */}

      <div className="section-heading shop-heading">

        <h2>Shop All Jewellery</h2>

        <div className="shop-heading-decoration">

          <span />

          <Gem size={15} />

          <span />

        </div>

      </div>

      <div className="shop-layout">

        {/* =====================================
            LEFT CATEGORY SIDEBAR
        ===================================== */}

        <aside className="shop-sidebar">

          <div className="shop-sidebar-heading">

            <Layers3 size={21} />

            <h3>Categories</h3>

          </div>

          <nav
            className="shop-category-list"
            aria-label="Product categories"
          >

            {/* ALL CATEGORIES */}

            <motion.button
              type="button"
              className={`shop-category-item shop-all-category ${
                !category ? 'is-active' : ''
              }`}
              onClick={handleAllCategories}
              aria-expanded={categoriesExpanded}
              whileTap={{
                scale: reduceMotion ? 1 : 0.97,
              }}
            >

              <Layers3 size={19} />

              <span>All Categories</span>

              <span className="shop-category-count">

                {visibleProducts.length}

              </span>

              {categoriesExpanded ? (

                <ChevronUp
                  size={17}
                  className="shop-category-chevron"
                />

              ) : (

                <ChevronDown
                  size={17}
                  className="shop-category-chevron"
                />

              )}

            </motion.button>

            {/* CATEGORY OPTIONS */}

            {categoriesExpanded && (

              <div className="shop-category-options">

                {categoryCounts.map((item) => {

                  const Icon =
                    categoryIcons[normalizeCategory(item.name)] ?? Gem;

                  const active =
                    normalizeCategory(category) ===
                    normalizeCategory(item.name);

                  return (

                    <motion.button
                      type="button"
                      key={item.name}
                      className={`shop-category-item ${
                        active ? 'is-active' : ''
                      }`}
                      onClick={() =>
                        updateQuery(
                          'category',
                          active ? '' : item.name,
                        )
                      }
                      aria-pressed={active}
                      whileTap={{
                        scale: reduceMotion ? 1 : 0.96,
                      }}
                    >

                      <Icon size={19} />

                      <span>{item.name}</span>

                      <span className="shop-category-count">

                        {item.count}

                      </span>

                    </motion.button>

                  );
                })}

              </div>

            )}

          </nav>

        </aside>

        {/* =====================================
            RIGHT PRODUCT CONTENT
        ===================================== */}

        <main className="shop-main">

          {/* TOOLBAR */}

          <div className="shop-toolbar">

            <p
              className="shop-results-count"
              role="status"
            >

              Showing {products.length} of{' '}
              {selectedCategoryCount} products

            </p>

            <div className="shop-toolbar-controls">

              {/* SEARCH */}

              <label className="shop-search-control">

                <Search size={18} />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    updateQuery(
                      'search',
                      event.target.value,
                    )
                  }
                  placeholder="Search products by name or SKU..."
                  aria-label="Search products by name or SKU"
                />

              </label>

              {/* SORTING */}

              <label className="shop-sort-control">

                <span>Sort by:</span>

                <select
                  value={sort}
                  onChange={(event) =>
                    updateQuery(
                      'sort',
                      event.target.value,
                    )
                  }
                  aria-label="Sort products"
                >

                  <option value="recommended">
                    Recommended
                  </option>

                  <option value="price-low">
                    Price: Low to high
                  </option>

                  <option value="price-high">
                    Price: High to low
                  </option>

                  <option value="name">
                    Name
                  </option>

                </select>

              </label>

              {/* GRID / LIST VIEW */}

              <div
                className="shop-view-toggle"
                aria-label="Product view"
              >

                <button
                  type="button"
                  className={
                    viewMode === 'grid'
                      ? 'is-active'
                      : ''
                  }
                  onClick={() =>
                    setViewMode('grid')
                  }
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                >

                  <Grid2X2 size={19} />

                </button>

                <button
                  type="button"
                  className={
                    viewMode === 'list'
                      ? 'is-active'
                      : ''
                  }
                  onClick={() =>
                    setViewMode('list')
                  }
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                >

                  <List size={19} />

                </button>

              </div>

            </div>

          </div>

          {/* =====================================
              ACTIVE FILTERS
          ===================================== */}

          {(category || search) && (

            <div className="shop-active-filters">

              {category && (

                <span>
                  Category: {category}
                </span>

              )}

              {search && (

                <span>
                  Search: {search}
                </span>

              )}

              <button
                type="button"
                onClick={clearFilters}
              >

                Clear filters

              </button>

            </div>

          )}

 {/* {/* ANIMATED PRODUCT GRID */}

{products.length > 0 ? (
  <div
    key={`${category || 'all'}-${viewMode}`}
    className={`product-grid shop-product-grid ${
      viewMode === 'list' ? 'is-list-view' : ''
    }`}
  >
    {products.map((product, index) => (
      <motion.div
        key={`${category}-${product.id}`}
        className="shop-spring-product"
        initial={{
          y: 100,
          opacity: 0,
          scale: 0.85,
        }}
        animate={{
          y: 0,
          opacity: 1,
          scale: 1,
        }}
        transition={{
          y: {
            type: 'spring',
            stiffness: 100,
            damping: 14,
            mass: 0.8,
            delay: index * 0.12,
          },
          scale: {
            type: 'spring',
            stiffness: 100,
            damping: 14,
            delay: index * 0.12,
          },
          opacity: {
            duration: 0.35,
            delay: index * 0.12,
          },
        }}
      >
        <ProductCard product={product} />
      </motion.div>
    ))}
  </div>
) : (
  <div className="shop-empty-state">
    <SlidersHorizontal size={30} />

    <h3>No jewellery found</h3>

    <p>
      Try changing your search or selecting another category.
    </p>

    <button type="button" onClick={clearFilters}>
      Clear filters
    </button>
  </div>
)}


        </main>

      </div>

    </section>

  );
}