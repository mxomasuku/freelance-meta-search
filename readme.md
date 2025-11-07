Freelance Meta-Search — Local Setup

Minimal, no-BS guide to run the stack locally.

0) Prerequisites
	•	PHP 8.2+ (php, php-sqlite, php-mbstring, php-xml, php-curl)
	•	Composer 2+
	•	Node.js 18+ (20+ recommended) and npm
	•	SQLite (or Postgres/MySQL if you swap the driver)
	•	Git

Check: php -v, composer -V, node -v, npm -v

⸻

1) Clone

git clone https://github.com/mxomasuku/freelance-meta-search.git
cd freelance-meta-search


⸻

2) Backend env

cp .env.example .env
php artisan key:generate

Edit .env (SQLite local default):

APP_NAME="Freelance Meta-Search"
APP_ENV=local
APP_KEY=base64:generated-by-artisan
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

# Database (SQLite)
DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/freelance-meta-search/database/database.sqlite
# Create the file if it doesn't exist:
# touch database/database.sqlite

# Sanctum / CORS
FRONTEND_URL=http://127.0.0.1:5173
SESSION_DOMAIN=127.0.0.1
SANCTUM_STATEFUL_DOMAINS=127.0.0.1:5173,localhost:5173

macOS/Linux: touch database/database.sqlite
Windows (PowerShell): ni database\database.sqlite -Type File

Install PHP deps:

composer install

Run migrations:

php artisan migrate

If you change migrations later: php artisan migrate:fresh (⚠ wipes DB)

⸻

3) Frontend env

Install Node deps:

npm install

package.json should have:

{
  "scripts": {
    "dev": "vite",
    "build": "vite build && php artisan view:clear",
    "preview": "vite preview --host --port 5173"
  }
}


⸻

4) Vite config (already set)

vite.config.js should proxy API to Laravel:

import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    laravel({
      input: ['resources/css/app.css', 'resources/js/main.jsx'],
      refresh: true,
    }),
  ],
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})


⸻

5) Run it

Terminal A (Laravel API):

php artisan serve --host=127.0.0.1 --port=8000

Terminal B (React/Vite):

npm run dev

Open: http://127.0.0.1:5173

⸻

6) First-run flow
	•	Register a user via /register
	•	Roles: client or talent
	•	Login redirects you to the correct dashboard
	•	Token is stored in localStorage and passed as Authorization: Bearer <token>

⸻

7) Important paths
	•	API routes: routes/api.php (mounted at /api/*)
	•	Web shell (blade root): resources/views
	•	React app entry: resources/js/main.jsx
	•	React pages: resources/js/pages/*
	•	React components: resources/js/components/*
	•	Auth Context: resources/js/state/AuthContext.jsx
	•	Tailwind entry: resources/css/app.css

⸻

8) Core endpoints (happy-path)

Public:
	•	GET /api/health
	•	GET /api/listings?query=react&max_age_days=30

Auth:
	•	POST /api/auth/register
	•	POST /api/auth/login
	•	GET  /api/auth/me
	•	POST /api/auth/logout

Client (requires role=client):
	•	POST /api/jobs — create job
	•	GET  /api/jobs/my — my jobs
	•	GET  /api/talent/search?query=&location=&min_experience= — search talents
	•	GET  /api/talent/{id} — view a talent profile

Talent (requires role=talent):
	•	GET  /api/preferences
	•	POST /api/preferences

⸻

9) Production build (optional)

npm run build
php artisan config:cache
php artisan route:cache
php artisan view:cache

Serve via a proper web server (Nginx/Apache) pointing to Laravel’s public/.

⸻

10) Troubleshooting (read this if you hit a wall)

SQLSTATE no such table ...
	•	You forgot migrations. Run: php artisan migrate (or migrate:fresh).
	•	Check .env DB path (absolute path for SQLite).

Target class [role] does not exist
	•	Register the role middleware in bootstrap/app.php:

$middleware->alias([
    'role' => \App\Http\Middleware\EnsureUserRole::class,
    'verified' => \App\Http\Middleware\EnsureEmailIsVerified::class,
]);


	•	And ensure your routes use ->middleware('role:client') / role:talent.

419 Page Expired
	•	Missing CSRF token when hitting web routes directly — always hit API endpoints via frontend.
	•	For API-only, use the Sanctum token flow already configured.

⸻

You’re ready.
Run both servers, open http://127.0.0.1:5173, register, and explore the dashboards!