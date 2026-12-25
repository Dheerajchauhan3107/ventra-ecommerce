# VÉNTRA

Premium lifestyle e-commerce demonstration by DC DEVELOPERS.

## Run on Windows

```powershell
cd "C:\Users\visha\OneDrive\Desktop\Chrome\My Projects\Sample websites\E-commerce"
npm install
npm run dev
```

Open the local address printed by Vite (normally http://localhost:5173).

## Build

```powershell
npm run build
npm run preview
```

## Demo behavior

- 24 demonstration products are defined in `src/data.ts`.
- Cart and wishlist state persist in browser local storage.
- Account, newsletter and contact interactions are local demonstrations.
- Checkout creates only a demonstration order reference. It collects no real payment or card details.
- Use coupon `VENTRA10` for a 10% illustrative discount.

No backend or database is necessary because all meaningful demo operations can be completed locally. This avoids exposing personal data and unnecessary infrastructure.

## Architecture

- React 19, TypeScript and Vite single-page application
- React Router routes
- Custom responsive CSS
- Lucide React icons
- Unsplash-hosted demonstration imagery

## Security and limitations

No credentials or payment data are transmitted or stored on a backend. Account data is not authenticated. Newsletter and contact submissions are interface demonstrations and are not sent to a server.
