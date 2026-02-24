require('dotenv').config();
const fastify = require('fastify')({ logger: true });

// Register CORS
fastify.register(require('@fastify/cors'), {
  origin: '*',
  methods: ['GET']
});

// Health check route
fastify.get('/', async (request, reply) => {
  return {
    status: 'ok',
    message: 'Dainik Chintak API is running',
    version: '1.0.0'
  };
});

// Register routes
fastify.register(require('./routes/posts'), { prefix: '/v1' });
fastify.register(require('./routes/categories'), { prefix: '/v1' });

// Start server
const start = async () => {
  try {
    await fastify.listen({
      port: process.env.PORT || 3000,
      host: '0.0.0.0'
    });
    console.log(`Server running on port ${process.env.PORT || 3000}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();