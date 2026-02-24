const { getPosts, getPostBySlug, getBreakingNews } = require('../services/wordpress');

async function postRoutes(fastify) {

  // GET /posts — latest posts with pagination
  fastify.get('/posts', async (request, reply) => {
    try {
      const { page = 1, per_page = 15, category, search } = request.query;

      const result = await getPosts({
        page: parseInt(page),
        perPage: parseInt(per_page),
        categoryId: category,
        search
      });

      return reply.send({
        success: true,
        meta: result.meta,
        data: result.data
      });

    } catch (error) {
      return reply.status(500).send({
        success: false,
        message: error.message
      });
    }
  });

  // GET /posts/breaking — sticky/breaking news
  fastify.get('/posts/breaking', async (request, reply) => {
    try {
      const result = await getBreakingNews();
      return reply.send({
        success: true,
        data: result.data
      });
    } catch (error) {
      return reply.status(500).send({
        success: false,
        message: error.message
      });
    }
  });

  // GET /posts/:slug — single post by slug
  fastify.get('/posts/:slug', async (request, reply) => {
    try {
      const { slug } = request.params;
      const result = await getPostBySlug(slug);

      if (!result.data || result.data.length === 0) {
        return reply.status(404).send({
          success: false,
          message: 'Post not found'
        });
      }

      return reply.send({
        success: true,
        data: result.data[0]
      });

    } catch (error) {
      return reply.status(500).send({
        success: false,
        message: error.message
      });
    }
  });

}

module.exports = postRoutes;