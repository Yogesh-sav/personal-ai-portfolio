import { Redis } from '@upstash/redis';

let redisClient = null;

export const getRedisClient = () => {
  if (redisClient) {
    return redisClient;
  }

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error(
      'Missing Upstash Redis environment configuration'
    );
  }

  redisClient = new Redis({
    url,
    token,
    enableTelemetry: false,
  });

  return redisClient;
};