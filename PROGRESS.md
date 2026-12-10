# Marketplace app: progress (updated 10 Dec 2026)

MERN marketplace, Mercari-inspired. Local path: /Users/janika/Desktop/Online Marketplace P./marketplace
GitHub: barmanjanika319-rgb/marketplace (push with a Personal Access Token)

## Done
- Server (server/, port 5001): Express, MongoDB Atlas, Mongoose, JWT auth, bcrypt
- API: auth, products (search, category, audience, price filters), upload (Cloudinary), orders (buyer and seller side), favorites, reviews, seller stats
- Client (client/, port 5173): React + Vite + React Router
- Pages: Home (video hero, photo tiles, new arrivals), product page (size, multiple colors, About, Terms, reviews, related), cart, checkout (pay on delivery, demo), orders, favorites, seller dashboard with side rail, my listings, orders received, 404
- One account for buying and selling (Buying/Selling switch)
- Own logo added; favicon may still need a square version

## Not done yet
- DEPLOY (next step): Render for server, Vercel for client
- Before deploy: test Cloudinary upload; create new MongoDB user "marketplace-app" and allow 0.0.0.0/0 in Atlas Network Access; check client/public/hero.mp4 is small
- Later: product stock/quantity, photo per color, AI description helper, admin dashboard, payment (test mode), chat

## Deploy settings (decided)
- Render web service: root directory server, build npm install, start node index.js, env vars MONGO_URI, JWT_SECRET, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLIENT_URL (the Vercel address, no trailing slash)
- Vercel: root directory client, env var VITE_API_URL (the Render address, no trailing slash); client/vercel.json already handles page reloads

## Notes for Claude
- Student, writes Bengali and English, likes step by step instructions in Bengali with English terms
- Always say which VS Code terminal to use for each command: node server (backend, do not type there), node client (frontend, do not type there), zsh marketplace (git and installs)
- Prefers full-file replacements over small edits, and error text copied as text instead of screenshots
- Chat usage limit is tight: keep answers short, no big code unless needed