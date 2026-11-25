# Marketplace App: Progress

A Mercari-inspired online marketplace (MERN stack). Built to learn full-stack development.

## Stack
React (planned), Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs

## Done
- Express server (port 5001) with CORS and JSON parsing
- MongoDB Atlas connection via `.env` (MONGO_URI, JWT_SECRET)
- Product model and routes: GET all products, POST new product (login required)
- User model, register and login with hashed passwords (bcrypt) and JWT tokens
- Auth middleware (`middleware/auth.js`) protecting routes
- Code pushed to GitHub, `.env` and `node_modules` ignored

## Project structure
```
marketplace/
  client/        (React app, not started)
  server/
    middleware/auth.js
    models/Product.js, User.js
    routes/productRoutes.js, authRoutes.js
    index.js
    .env         (not in Git)
```

## Run the server
```
cd server
npm install
npm run dev
```
Needs a `.env` file with MONGO_URI and JWT_SECRET.

## Next steps
1. Update and delete products (only the seller's own)
2. Get one product by id
3. Search and category filter
4. React frontend (product list, login, add product form)
5. Image upload, cart, orders, deploy