# Lendly — Next.js 14 + TypeScript + Firebase (scaffold)

This repo is a starter scaffold for Lendly — a rental platform for giving a second life to unused items.

Tech stack
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Zustand (state)
- Firebase (Firestore + Auth)
- Lucide icons

Quick start
1. Copy `.env.example` to `.env.local` and fill Firebase values.
2. Install dependencies:

```powershell
cd "c:\Users\markh\Desktop\Development and coding\Projects\VIBE_CODING\lendly web app"
npm install
```

3. Run dev server:

```powershell
npm run dev
```

Vercel
- `vercel.json` is included for a straightforward deployment.

Notes
- Firebase auth and Firestore wiring are minimal; complete security rules and server-side logic are still required before production.
- This scaffold provides pages and components to extend.

Beginner-friendly guide (for your first project)
------------------------------------------------

This section explains every part of the scaffold step-by-step. If this is your first ever project, follow each step carefully.

1) What this project contains
- Next.js 14 App Router: a modern React framework that runs both on the server and in the browser. The `app/` folder contains pages. Files like `app/page.tsx` are the home page.
- TypeScript: JavaScript with types. Files end with `.ts` or `.tsx`.
- Tailwind CSS: a utility-first CSS framework used in `styles/globals.css` and configured in `tailwind.config.cjs`.
- Firebase: used for Authentication (email + phone OTP), Firestore (database), and Storage (image uploads).
- Zustand: small library for global state (we use it to store current user and theme).

2) How the code is organized (important files)
- `app/` — All the pages of the site. Key pages:
	- `app/page.tsx` — Home
	- `app/browse/page.tsx` — Browse listings
	- `app/item/[id]/page.tsx` — Item details for a specific listing
	- `app/list/page.tsx` — Form to list a new item
	- `app/profile/page.tsx` — Your profile and items
	- `app/auth/page.tsx` — Authentication UI (email + phone OTP)
	- `app/admin/page.tsx` — Hidden admin dashboard for managing users and listings
- `components/` — Reusable UI pieces:
	- `Navbar.tsx`, `Footer.tsx` — site chrome
	- `ItemCard.tsx` — compact listing card used in browse
	- `ItemGallery.tsx` — gallery for images
	- `ThemeToggle.tsx` — light/dark toggle using Zustand
	- `AuthClient.tsx` — client-only component that handles login/signup and phone OTP flows
	- `ListClient.tsx` — client form for creating a listing (uploads images and saves to Firestore)
	- `AdminClient.tsx` — admin dashboard controls (delete listing, ban/promote users)
- `lib/` — helpers talking to Firebase:
	- `firebase.ts` — initialization using environment variables
	- `listings.ts` — create/get/delete listing helpers
	- `storage.ts` — small helpers to upload images to Firebase Storage
	- `admin.ts` — admin helpers to list users and set role/banned flags
- `store/useStore.ts` — Zustand global state (current user and theme)

3) Environment variables (what to put in `.env.local`)
Copy `.env.example` to `.env.local`. Fill the Firebase values you get from the Firebase console for your project. These values connect the app to your Firebase project. If you don't have one yet, create a free Firebase project and enable Authentication (Email & Phone) and Firestore.

4) Running the project locally (simple step-by-step)
- Open a terminal (PowerShell on Windows). Go to the project folder:

```powershell
cd "C:\Users\markh\Desktop\Development and coding\Projects\VIBE_CODING\lendly web app"
```

- Install dependencies (only needed once):

```powershell
npm install
```

- Start the dev server:

```powershell
npm run dev
```

- Open http://localhost:3000 in your browser.

5) How authentication works (email + phone OTP)
- The component `AuthClient` uses Firebase Auth. It provides:
	- Email sign-up and sign-in (createUserWithEmailAndPassword and signInWithEmailAndPassword).
	- Phone OTP sign-in: uses Firebase `RecaptchaVerifier` (renders an invisible reCAPTCHA) and `signInWithPhoneNumber`. When the OTP is verified we create/update a Firestore `users` document that stores `role` and `banned` flags.

6) Listing flow (how a listing is created)
- `ListClient` is the form on `app/list`.
- When you submit the form:
	- Images are uploaded to Firebase Storage via `lib/storage.ts` which returns public download URLs.
	- A Firestore document is created in `listings` (via `lib/listings.ts`) storing the title, description, price, image URLs, ownerId and createdAt.

7) Browse and item pages
- `app/browse` uses a client component `BrowseClient` that fetches `listings` from Firestore and renders `ItemCard` for each.
- `app/item/[id]` uses `ItemClient` to fetch one listing by id and render the gallery and details.

8) Admin dashboard (what admins can do)
- Admins can visit `/admin`.
- `AdminClient` shows all listings and users (reads `listings` collection and `users` collection).
- Admin actions available:
	- Delete listing: removes the Firestore document from `listings`.
	- Ban/unban user: sets `banned` flag in the user's Firestore document.
	- Promote user to admin: sets `role: 'admin'` in the user's Firestore document.

9) Security and next steps (IMPORTANT)
- The current scaffold executes admin actions from client-side code and assumes the logged-in user is an admin (reads role from the `users` doc). This is okay for testing but not secure for production. For production you must:
	- Add Firestore security rules that prevent non-admins from calling admin-only writes.
	- Move admin-only operations to a trusted environment (Cloud Functions or server-side APIs) and verify the caller's identity and role.
	- Add validation and storage rules for image uploads.

10) Troubleshooting tips for beginners
- If a page shows empty or loading forever:
	- Confirm `.env.local` values are correct and match a Firebase project.
	- Check the browser console for errors and the terminal where `npm run dev` is running.
- Phone OTP not working:
	- Make sure Phone sign-in is enabled in Firebase Auth.
	- Make sure your domain (localhost or deployed domain) is allowed in Firebase.
	- Recaptcha needs to load; check the browser console for recaptcha errors.
- If you see TypeScript errors in your editor but the app runs fine:
	- Run `npm install` to ensure types are present. If types still complain, try restarting your editor's TypeScript server.

11) Deploying to Vercel
- `vercel.json` is included. When you deploy, add the same environment variables in Vercel's project settings and deploy.

12) Next steps you can ask me to implement
- Add server-side endpoints for admin actions (Cloud Functions) and secure them with callable functions.
- Add image resizing and optimized upload flow.
- Build the booking flow (request/approve bookings, payments).
- Improve UI with shadcn components and refine accessibility.

If you'd like, I can continue and implement secure server-side admin endpoints and add Firestore rules as the next step.

Ads and preview
----------------

I added three ad banner SVGs in `public/ads` and a preview page so you can view them quickly in the browser:

- `public/ads/banner1.svg` — Large soft banner (rounded, subtle colors)
- `public/ads/banner2.svg` — Leaderboard-style banner
- `public/ads/personalized.svg` — Template for a personalized banner (shows placeholder name)

Preview them locally:

```powershell
npm run dev
# Open http://localhost:3000/ads
```

Tips for exporting and using on Google Ads:
- Google Ads supports multiple sizes and file formats (PNG, JPEG, GIF). You can open the SVG in a vector editor (Figma, Illustrator, or Inkscape) and export to PNG.
- Keep creatives light (small file size), clear CTA, and non-intrusive visuals. The banners provided are intentionally soft, with rounded corners and a calm color palette.

