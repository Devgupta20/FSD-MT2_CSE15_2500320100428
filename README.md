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
