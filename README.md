# Product API with Redis Caching

This project implements a high-performance Product API using Express.js and Redis.

## Features
- CRUD operations for products
- Redis caching for GET /products
- Cache expiration (TTL 60 seconds)
- Cache invalidation on create, update, delete
- Cache hit/miss logging

## How It Works
- First GET request -> CACHE MISS (data stored in Redis)
- Subsequent GET requests -> CACHE HIT (served from Redis)
- When product is modified -> Cache cleared

## Tech Stack
- Node.js
- Express.js
- Redis (Docker)


