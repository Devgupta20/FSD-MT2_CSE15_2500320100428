# E-Commerce Management System (Backend REST API)

Backend REST API built with **Node.js**, **Express.js**, and **MongoDB** (Mongoose).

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
