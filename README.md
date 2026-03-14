# AI Notes Locker

AI Notes Locker is a full-stack study assistant for uploading PDF or TXT notes, extracting readable text, generating AI summaries, and managing everything from a cleaner dashboard.

## Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router
- Backend: Node.js, Express, MongoDB, Multer
- Services: Cloudinary, Google Gemini, `pdf-parse`

## Features

- Secure signup and login with JWT
- PDF and TXT uploads up to 10 MB
- Text extraction for uploaded notes
- AI-generated summary and keywords
- Searchable notes dashboard
- Settings page with UI preferences

## Project Structure

```text
backend/   Express API, upload handling, AI integration, database models
frontend/  React app, dashboard UI, auth pages, note views
```

## Environment Variables

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GEMINI_API_KEY=your_gemini_api_key
```

Create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Run Locally

Backend:

```powershell
cd backend
npm install
npm run dev
```

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

## Checks

Frontend:

```powershell
cd frontend
npm run lint
npm run build
```

Backend syntax check:

```powershell
Get-ChildItem backend -Recurse -Filter *.js |
  Where-Object { $_.FullName -notmatch '\\node_modules\\' } |
  ForEach-Object { node --check $_.FullName }
```

## Security Notes

- Do not commit `.env` files or API keys
- Keep backend-only secrets out of frontend code
- Rotate keys immediately if they were ever pushed to a public repo
