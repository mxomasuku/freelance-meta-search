<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Freelance Meta-Search</title>

  {{-- Inject React Fast Refresh preamble --}}
  @viteReactRefresh

  {{-- Load your app (must include the React entry) --}}
  @vite(['resources/css/app.css', 'resources/js/main.jsx'])
</head>
<body class="min-h-screen">
  <div id="root"></div>
</body>
</html>