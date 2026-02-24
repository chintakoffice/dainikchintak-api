const { getCategories } = require('../services/wordpress');

async function categoryRoutes(fastify) {

  // GET /categories — all categories
  fastify.get('/categories', async (request, reply) => {
    try {
      const result = await getCategories();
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

}

module.exports = categoryRoutes;