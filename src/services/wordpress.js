const axios = require('axios');
const cache = require('../utils/cache');

const WP_BASE_URL = process.env.WP_BASE_URL;

const wpFields = {
  posts: 'id,date,slug,title,excerpt,content,featured_media,categories,tags,link',
  media: 'id,source_url,alt_text',
  categories: 'id,name,slug,count,parent'
};

async function fetchFromWP(endpoint, params = {}, cacheKey) {
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`Cache HIT: ${cacheKey}`);
    return cached;
  }

  console.log(`Cache MISS: ${cacheKey} — fetching from WordPress`);

  try {
    const response = await axios.get(`${WP_BASE_URL}${endpoint}`, {
      params,
      timeout: 15000,
      headers: {
        'User-Agent': 'DainikChintakApp/1.0'
      }
    });

    const data = response.data;
    const total = response.headers['x-wp-total'];
    const totalPages = response.headers['x-wp-totalpages'];

    const result = {
      data,
      meta: {
        total: parseInt(total) || null,
        totalPages: parseInt(totalPages) || null
      }
    };

    cache.set(cacheKey, result);
    return result;

  } catch (error) {
    console.warn(`WordPress API unavailable, using mock data: ${error.message}`);
    return getMockData(endpoint, params);
  }
}

function getMockData(endpoint, params) {
  if (endpoint === '/categories') {
    return {
      data: [
        { id: 1, name: 'राजनीति', slug: 'politics', count: 450, parent: 0 },
        { id: 2, name: 'खेल', slug: 'sports', count: 320, parent: 0 },
        { id: 3, name: 'मनोरंजन', slug: 'entertainment', count: 280, parent: 0 },
        { id: 4, name: 'व्यापार', slug: 'business', count: 210, parent: 0 },
        { id: 5, name: 'प्रदेश', slug: 'state', count: 190, parent: 0 },
        { id: 6, name: 'अपराध', slug: 'crime', count: 150, parent: 0 },
        { id: 7, name: 'धर्म', slug: 'religion', count: 130, parent: 0 },
        { id: 8, name: 'शिक्षा', slug: 'education', count: 120, parent: 0 }
      ],
      meta: { total: 8, totalPages: 1 }
    };
  }

  if (endpoint === '/posts') {
    const mockPosts = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      date: new Date(Date.now() - i * 3600000).toISOString(),
      slug: `mock-post-${i + 1}`,
      title: { rendered: `ताज़ा खबर: यह एक परीक्षण समाचार है ${i + 1}` },
      excerpt: { rendered: `यह समाचार का सारांश है। इसमें मुख्य बिंदुओं को संक्षेप में प्रस्तुत किया गया है। अधिक जानकारी के लिए पूरी खबर पढ़ें।` },
      content: { rendered: `<p>यह पूरी खबर का विस्तृत विवरण है। यहां समाचार की सभी जानकारी दी गई है।</p><p>दूसरा पैराग्राफ यहां है जिसमें और अधिक विवरण है।</p>` },
      featured_media: i + 100,
      categories: [Math.ceil(Math.random() * 8)],
      _embedded: {
        'wp:featuredmedia': [{
          source_url: `https://picsum.photos/seed/${i + 1}/800/450`,
          alt_text: `News image ${i + 1}`
        }]
      }
    }));

    return {
      data: mockPosts,
      meta: { total: 200, totalPages: 14 }
    };
  }

  return { data: [], meta: { total: 0, totalPages: 0 } };
}

async function getPosts({ page = 1, perPage = 15, categoryId, search, sticky } = {}) {
  const params = {
    page,
    per_page: perPage,
    _fields: wpFields.posts,
    _embed: 'wp:featuredmedia'
  };

  if (categoryId) params.categories = categoryId;
  if (search) params.search = search;
  if (sticky !== undefined) params.sticky = sticky;

  const cacheKey = `posts_${page}_${perPage}_${categoryId || 'all'}_${search || ''}_${sticky || ''}`;
  return fetchFromWP('/posts', params, cacheKey);
}

async function getPostBySlug(slug) {
  const params = {
    slug,
    _fields: wpFields.posts,
    _embed: 'wp:featuredmedia'
  };
  const cacheKey = `post_slug_${slug}`;
  return fetchFromWP('/posts', params, cacheKey);
}

async function getCategories() {
  const params = {
    per_page: 100,
    _fields: wpFields.categories,
    hide_empty: true
  };
  const cacheKey = 'categories_all';
  return fetchFromWP('/categories', params, cacheKey);
}

async function getBreakingNews() {
  const params = {
    per_page: 5,
    _fields: wpFields.posts,
    _embed: 'wp:featuredmedia',
    sticky: true
  };
  const cacheKey = 'breaking_news';
  return fetchFromWP('/posts', params, cacheKey);
}

module.exports = {
  getPosts,
  getPostBySlug,
  getCategories,
  getBreakingNews
};