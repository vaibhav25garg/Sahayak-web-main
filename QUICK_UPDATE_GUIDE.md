# Quick Update Guide - React Frontend

## When You Make Changes to React Code

Follow these simple steps to update your React frontend in Django:

### Step 1: Edit React Files
Edit any files in the `frontend/` directory:
- `frontend/App.tsx`
- `frontend/views/*.tsx`
- `frontend/components/*.tsx`
- etc.

### Step 2: Rebuild React
```bash
cd frontend
npm run build
```

### Step 3: Copy Build to Django
```bash
# From project root (c:\Users\thefu\sahayak-circle-website\)
Copy-Item -Path "frontend\dist\index.html" -Destination "templates\index.html" -Force
Copy-Item -Path "frontend\dist\assets\*" -Destination "static\react\" -Recurse -Force
```

### Step 4: Update Static Paths (If JS filename changed)
Open `templates/index.html` and find the line with:
```html
<script type="module" crossorigin src="/assets/index-XXXXX.js"></script>
```

Change it to:
```html
<script type="module" crossorigin src="/static/react/index-XXXXX.js"></script>
```

### Step 5: Restart Django (if running)
```bash
# Kill the server (Ctrl+C in terminal)
# Then restart
python manage.py runserver
```

## One-Line Update Script (PowerShell)

Save this as `update-react.ps1` in your project root:

```powershell
cd frontend
npm run build
cd ..
Copy-Item -Path "frontend\dist\index.html" -Destination "templates\index.html" -Force
Copy-Item -Path "frontend\dist\assets\*" -Destination "static\react\" -Recurse -Force
Write-Host "✅ React build copied to Django!"
Write-Host "⚠️ Don't forget to update static paths in templates/index.html if the JS filename changed!"
```

Then run:
```bash
.\update-react.ps1
```

## Important Paths to Remember

| What | Where |
|------|-------|
| React Source | `frontend/` |
| React Build Output | `frontend/dist/` |
| Django Template | `templates/index.html` |
| React Static Files | `static/react/` |
| Django URLs | `config/urls.py` |
| Django View | `config/views.py` |

## Common Issues

### Issue: Blank Page
**Solution:** Check browser console. Usually means static paths are wrong in `templates/index.html`.

### Issue: 404 for JS files
**Solution:** Make sure the JS file path in `templates/index.html` starts with `/static/react/` not `/assets/`

### Issue: Logo not showing
**Solution:** Make sure `static/react/logo.png` exists and the path in `App.tsx` is `/static/react/logo.png`

## Testing Your Changes

1. Start Django server: `python manage.py runserver`
2. Open browser: `http://127.0.0.1:8000/`
3. Check browser console for errors (F12)
4. Test navigation between pages
5. Check that API endpoints still work: `http://127.0.0.1:8000/api/`

## Access Points

- **React Frontend:** http://127.0.0.1:8000/
- **Django Admin:** http://127.0.0.1:8000/admin/
- **Django Dashboard:** http://127.0.0.1:8000/dashboard/
- **API Endpoints:** http://127.0.0.1:8000/api/
- **Public Django Views:** http://127.0.0.1:8000/public/

That's it! Your React frontend is now integrated with Django. 🚀
