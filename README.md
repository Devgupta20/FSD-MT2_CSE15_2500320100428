# E-Commerce Management System (Backend REST API)

Backend REST API built with **Node.js**, **Express.js**, and **MongoDB** (Mongoose), organized cleanly into **models**, **controllers**, **routes**, and **middleware**.

## Project Structure

```text
ecommerce/
├── controllers/
│   ├── cartController.js
│   ├── orderController.js
│   └── productController.js
├── middleware/
│   └── errorHandler.js
├── models/
│   ├── Cart.js
│   ├── Order.js
│   └── Product.js
├── postman/
│   └── ecommerce_api.postman_collection.json
├── routes/
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   └── productRoutes.js
├── utils/
│   ├── AppError.js
│   └── validation.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file based on `.env.example` and set `MONGO_URI` (and optionally `PORT`).
3. Start the server:
   ```bash
   npm start
   ```

## Module 1: Product Management

### Product Schema
| Attribute | Data Type |
|---|---|
| `productName` | String |
| `category` | String |
| `price` | Number |
| `stock` | Number |
| `description` | String |
| `createdAt` | Date |

### API Endpoints
| Method | Endpoint | Functionality |
|---|---|---|
| `POST` | `/api/products` | Add a new product |
| `GET` | `/api/products` | Retrieve all products |
| `GET` | `/api/products/:id` | Retrieve product by ID |
| `PUT` | `/api/products/:id` | Update product by ID |
| `DELETE` | `/api/products/:id` | Delete product by ID |

## Module 2: Shopping Cart Management

### Cart Schema
| Attribute | Data Type |
|---|---|
| `userName` | String |
| `productId` | ObjectId (ref: `Product`) |
| `quantity` | Number |
| `addedAt` | Date |

### API Endpoints
| Method | Endpoint | Functionality |
|---|---|---|
| `POST` | `/api/cart` | Add a product to cart |
| `GET` | `/api/cart/:userName` | Retrieve cart items of a user |
| `PUT` | `/api/cart/:id` | Update product quantity |
| `DELETE` | `/api/cart/:id` | Remove an item from cart |

## Module 3: Order Management

### Order Schema
| Attribute | Data Type |
|---|---|
| `userName` | String |
| `products` | Array of product details |
| `totalAmount` | Number |
| `orderStatus` | String (`Placed`, `Shipped`, `Delivered`) |
| `orderDate` | Date |

### API Endpoints
| Method | Endpoint | Functionality |
|---|---|---|
| `POST` | `/api/orders` | Place a new order |
| `GET` | `/api/orders` | Retrieve all orders |
| `GET` | `/api/orders/:id` | Retrieve order by ID |
| `PUT` | `/api/orders/:id/status` | Update order status (`Shipped` or `Delivered`) |

## Module 4: API Quality and Testing

- **Centralized Error Handling:** [middleware/errorHandler.js](middleware/errorHandler.js) and [utils/AppError.js](utils/AppError.js) handle malformed JSON, Mongoose `ValidationError`/`CastError`, operational errors, unknown routes, and unhandled server errors.
- **HTTP Status Codes:**
  - `200` OK (retrievals, updates, deletions)
  - `201` Created (new product, cart entry, order placement)
  - `400` Bad Request (validation errors, invalid ObjectId, invalid JSON, insufficient stock, invalid status update)
  - `404` Not Found (unknown route or missing product/cart/order ID)
  - `500` Internal Server Error (unexpected server failures)
- **Postman Testing:** Import [postman/ecommerce_api.postman_collection.json](postman/ecommerce_api.postman_collection.json) into Postman (`baseUrl` defaults to `http://localhost:5000`).
