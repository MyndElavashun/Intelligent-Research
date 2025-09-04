# 🍓 Nashville Berry Bowl Directory - Deployment Guide

## Quick Deploy Options

### 1. GitHub Pages (Recommended)
1. Upload all files to a GitHub repository
2. Go to Settings → Pages
3. Select "Deploy from a branch" → "main" → "/ (root)"
4. Your site will be live at: `https://username.github.io/repository-name`

### 2. Netlify
1. Drag and drop this entire folder to [netlify.com/drop](https://netlify.com/drop)
2. Your site will be live instantly with a random URL
3. Optional: Connect to GitHub for automatic deployments

### 3. Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in this directory
3. Follow the prompts to deploy

### 4. Local Testing
```bash
# Option 1: Python (if installed)
python -m http.server 8000
# Then open: http://localhost:8000

# Option 2: Node.js serve
npx serve .
# Then open the provided URL

# Option 3: Live Server (VS Code extension)
# Right-click index.html → "Open with Live Server"
```

## Files Included
- `index.html` - Main application
- `styles.css` - Styling
- `script.js` - Interactive functionality
- `*.svg` - Berry bowl icons
- `package.json` - Project configuration
- `README.md` - Project documentation

## Troubleshooting

### 404 Errors
- Ensure all files are uploaded to the same directory
- Check that file names match exactly (case-sensitive)

### Blank Page
- Check browser console for JavaScript errors
- Ensure all SVG files are present

### Features Not Working
- Verify JavaScript is enabled in browser
- Check that script.js loaded successfully

---

🎉 **Ready to share Nashville's best berry bowls with the world!**
