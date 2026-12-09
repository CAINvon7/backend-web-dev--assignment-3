# Assignment 3: Inventory and Data Management System

RESTful backend for managing a store or warehouse product catalogue using Node.js, Express.js, MongoDB, Mongoose, and dotenv.

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB Server running locally (or a MongoDB Atlas URI)
- Postman (for importing the collection and capturing submission screenshots)

## Setup & Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Update `PORT` and `MONGODB_URI` in `.env` if needed:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/inventory_db
   NODE_ENV=development
   ```
3. Start the server:
   ```bash
   npm start
   ```

## API Endpoints (`/api/products`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/products` | Create a new product (`201`) |
| `GET` | `/api/products` | List products with filtering, sorting, and pagination (`200`) |
| `GET` | `/api/products/:id` | Get a single product by ID (`200` / `404`) |
| `PUT` | `/api/products/:id` | Update product details with validation (`200` / `400` / `404`) |
| `DELETE` | `/api/products/:id` | Delete a product (`200` / `404`) |
| `PATCH` | `/api/products/:id/stock` | Adjust stock (`{ "change": 10 }` or `{ "change": -5 }`) |
| `GET` | `/api/products/low-stock` | Report products where `quantity <= reorderLevel` |
| `GET` | `/api/products/summary` | Category-wise aggregation report |

### Query Parameters for `GET /api/products`

- `category`: Filter by exact category (case-insensitive)
- `search`: Case-insensitive search across `name`, `sku`, `category`, and `supplier`
- `minPrice`, `maxPrice`: Filter by price range
- `sortBy` (or `sort`): Field to sort by (`name`, `sku`, `category`, `price`, `quantity`, `reorderLevel`, `supplier`, `createdAt`, `updatedAt`)
- `order` (or `sortOrder`): `asc` or `desc` (default `desc`)
- `page`: Page number (default `1`)
- `limit`: Items per page (default `10`, max `100`)

### Example Request Bodies

**Create Product (`POST /api/products`):**
```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 40,
  "reorderLevel": 20,
  "supplier": "Cello Pens"
}
```

**Adjust Stock (`PATCH /api/products/:id/stock`):**
```json
{
  "change": 10
}
```

## Capturing Submission Evidence

1. Import `postman_collection.json` into Postman.
2. Start the server (`npm start`) with MongoDB running.
3. Run each request in the collection and capture screenshots of the responses (`POST`, `GET` with pagination, `PUT`, `DELETE`, `PATCH /stock`, `GET /low-stock`, `GET /summary`).
