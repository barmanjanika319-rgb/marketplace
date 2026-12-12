# Meguri

Meguri is a marketplace for pre-loved fashion. One account can both buy and sell. Sellers list items with several colors and sizes, and buyers pick a color and size, add to cart and check out.

**Live demo:** https://marketplace-self-omega.vercel.app
**API:** https://marketplace-api-s2rt.onrender.com

> The API runs on a free plan, so the first request after a quiet period can take a little while to wake up.

## Features

- Browse and search by name, category, audience (Women, Men, Kids, Unisex) and price range
- Product page with a photo for each color, a thumbnail rail and a soft fade when the color changes
- **Stock per color**: selling one color only marks that color as sold out, and the whole product is sold out only when every color is at zero
- Several sizes per product, chosen by the buyer and carried through cart, checkout and orders
- Favorites (wish list), cart and checkout (pay on delivery)
- Order history for buyers, and an orders page for sellers where the status can be changed (placed, shipped, delivered)
- Seller dashboard and a "My listings" page
- Product reviews
- Login with JWT, one account for buying and selling
- Your own listings are hidden on the home page, because you cannot buy them
- Image upload to Cloudinary

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, lucide-react |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens |
| Images | Cloudinary |
| Hosting | Vercel (frontend), Render (backend) |

## How some parts work

- **Prices and stock are decided on the server.** The browser only sends product ids, the chosen color and size, and the delivery details. Prices always come from the database.
- **Buying is safe against two people at once.** Stock is reduced with a single database update that also checks that the color is still in stock, so the same item cannot be sold twice. If an order fails half way, the stock is put back.
- **The chosen size is checked on the server** against the sizes the seller listed.
- Older products that were created before colors had stock still work as before.

## Project structure

```
client/   React app (pages, components, styles)
server/
  models/   Mongoose models (User, Product, Order, Review, Favorite)
  routes/   Express routes (auth, products, orders, reviews, favorites, stats, upload)
```

## Run it locally

You need Node.js, a MongoDB database and a Cloudinary account.

1. Install the packages:

```bash
cd server
npm install
cd ../client
npm install
```

2. Create `server/.env`:

```
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=a-long-random-secret
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

3. Start the backend (runs on port 5001):

```bash
cd server
npm run dev
```

4. Start the frontend in a second terminal:

```bash
cd client
npm run dev
```

5. Open http://localhost:5173

The frontend reads the API address from `VITE_API_URL`. If it is not set, it uses `http://localhost:5001`.

## Deployment

The backend is deployed on Render and the frontend on Vercel. Both redeploy automatically on every push to the main branch. On Render, set the same environment variables as in `server/.env`, with `CLIENT_URL` pointing to the Vercel address. On Vercel, set `VITE_API_URL` to the Render address.

## Notes

- This is a demo project. Payment is pay on delivery and no real payment is taken.
- Some of the demo product photos are AI-generated.