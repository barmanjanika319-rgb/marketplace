# Marketplace

A full-stack online marketplace inspired by Mercari, built with the MERN stack. Users can sign up, list items for sale, browse and search products, and manage their own listings.

## Features

- Sign up and log in with JWT authentication (passwords hashed with bcrypt)
- One account for both buying and selling, with a buying/selling mode switch
- Browse products, with search by title and filter by category
- Product detail page
- Sellers can add products, and edit or delete only their own products (enforced on the server)

## Tech stack

- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas with Mongoose
- **Auth:** JSON Web Tokens, bcryptjs

## Project structure

```
marketplace/
  client/    React app
  server/    Express API
    middleware/   auth check
    models/       User, Product
    routes/       authRoutes, productRoutes
```

## API overview

| Method | Endpoint | Description | Login needed |
| --- | --- | --- | --- |
| POST | /api/auth/register | Create an account | No |
| POST | /api/auth/login | Log in, returns a token | No |
| GET | /api/products | List products (`search`, `category`, `minPrice`, `maxPrice`) | No |
| GET | /api/products/:id | Get one product | No |
| POST | /api/products | Add a product | Yes |
| PUT | /api/products/:id | Edit a product | Yes, owner only |
| DELETE | /api/products/:id | Delete a product | Yes, owner only |

## Run it locally

You need Node.js and a MongoDB Atlas database.

1. Backend:

```
cd server
npm install
```

Create `server/.env`:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_text
```

Then run `npm run dev`. The API starts on port 5001.

2. Frontend, in a second terminal:

```
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Planned

- Image upload
- Cart and orders
- Seller dashboard
- Deployment