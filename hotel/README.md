
# Hotel Offer Orchestrator

A hotel offer aggregation service built using Node.js,
TypeScript, Express, Temporal.io and Redis.

## Features

- Aggregates offers from two mock suppliers.
- Calls suppliers in parallel using Temporal.
- Deduplicates hotels based on normalized hotel names.
- Selects the cheapest offer for each hotel.
- Stores results in Redis.
- Performs price filtering inside Redis Sorted Sets.
- Includes supplier health checks.
- Dockerized deployment.
- Postman API collection.

## Architecture

Client
  |
Express API
  |
Temporal Workflow
  |
  +---- Supplier A Activity
  |
  +---- Supplier B Activity
  |
Deduplication and Price Comparison
  |
Redis Hash + Sorted Set
  |
API Response

## Requirements

- Docker
- Docker Compose
- Git

## Start the application

```bash
git clone <repository-url>
cd hotel-offer-orchestrator

docker compose up --build
```

## Application URLs

API:
http://localhost:3000

Temporal UI:
http://localhost:8080

Temporal Server:
localhost:7233

Redis:
localhost:6379

## API endpoints

### Get all hotels

```http
GET /api/hotels?city=delhi
```

### Filter hotels by price

```http
GET /api/hotels?city=delhi&minPrice=5000&maxPrice=6000
```

### Supplier A

```http
GET /supplierA/hotels?city=delhi
```

### Supplier B

```http
GET /supplierB/hotels?city=delhi
```

### Health

```http
GET /health
```

## Redis implementation

Redis Hash:
hotels:delhi:data

Redis Sorted Set:
hotels:delhi:prices

Price filtering:

```redis
ZRANGEBYSCORE hotels:delhi:prices 5000 6000
```

## Stop containers

```bash
docker compose down
```

Remove persistent data:

```bash
docker compose down -v
```

## Postman

Import:

postman/Hotel-Offer-Orchestrator.postman_collection.json

Run the collection to test the APIs.

## GitHub deployment

```bash
git init
git add .
git commit -m "Initial hotel offer orchestrator implementation"
git branch -M main

git remote add origin https://github.com/USERNAME/hotel-offer-orchestrator.git

git push -u origin main
```
