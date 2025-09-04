# 🍓 Nashville Berry Bowl Directory

A fun and interactive directory of Nashville's best berry bowl and açaí places, designed for kids and families to discover healthy and delicious options throughout Music City!

## ✨ Features

- 🗺️ Interactive directory of berry bowl locations
- 📍 Detailed information about each establishment
- ⭐ User reviews and ratings
- 🔍 Smart filter options (super healthy, coffee places, local favorites)
- 🎮 Gamified experience with points and achievements
- 📱 Mobile-responsive design
- 🎯 Kid-friendly interface and language

## 🚀 Microsoft-Free Setup

This project now runs completely without Microsoft dependencies! Works on Linux, macOS, and Windows.

### Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start
# Opens at: http://localhost:3000

# Build for deployment
npm run build
# Creates: nashville-berry-bowl-deploy.zip
```

### Alternative Setup (Cross-Platform)

```bash
# Make deploy script executable (Linux/macOS)
chmod +x deploy.sh

# Run deployment script
./deploy.sh
```

## 📦 Available Scripts

- `npm start` - Start development server (Node.js/Express)
- `npm run build` - Create deployment package
- `npm run deploy` - Build and show deployment instructions
- `npm run serve` - Alternative server command

## 🌐 Deployment Options

### 1. GitHub Pages (Recommended)
1. Push code to GitHub repository
2. Go to Settings → Pages
3. Deploy from main branch

### 2. Netlify
1. Drag & drop the `nashville-berry-bowl-deploy.zip` to netlify.com/drop
2. Instant deployment!

### 3. Vercel
```bash
npm i -g vercel
vercel
```

### 4. Local Testing
```bash
# Python (if available)
python -m http.server 8000

# Node.js serve
npx serve .

# Live Server (VS Code extension)
# Right-click index.html → "Open with Live Server"
```

## 🛠️ Technology Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Server**: Node.js + Express (development)
- **Build**: Node.js scripts (no PowerShell!)
- **Deployment**: Platform-agnostic (works everywhere)
- **Icons**: Custom SVG graphics

## 📁 Project Structure

```
nashville-berry-bowl-directory/
├── index.html              # Main application
├── enhanced_acai_directory.html  # Enhanced version
├── styles.css              # Main stylesheet
├── enhanced_styles.css     # Enhanced styles
├── script.js               # Core functionality
├── enhanced_script.js      # Enhanced features
├── server.js               # Node.js development server
├── build.js                # Cross-platform build script
├── deploy.sh               # Bash deployment script
├── package.json            # Node.js dependencies
├── *.svg                   # Berry bowl icons
└── nashville-berry-bowl-deploy/  # Deployment package
```

## 🎮 Interactive Features

- **Points System**: Earn points for exploring locations
- **Achievements**: Unlock badges for different activities
- **Learning Modules**: Fun facts about healthy eating
- **Social Sharing**: Share your berry bowl adventures
- **Favorites**: Save your preferred locations

## 🎯 Key Files for Deployment

For deployment, you need these essential files:
- `index.html` (main page)
- `enhanced_styles.css` (styling)
- `enhanced_script.js` (functionality)

## 🔧 Development

### Adding New Locations

1. Edit the `locations` array in `script.js`
2. Add location data with required fields
3. Test locally with `npm start`
4. Deploy with `npm run build`

### Customizing Styles

1. Modify `styles.css` for visual changes
2. Update `enhanced_styles.css` for advanced features
3. All styles are mobile-first and responsive

## 🤝 Contributing

We welcome contributions! This project is designed to be:
- **Kid-friendly**: Simple language and fun interactions
- **Cross-platform**: Works on any operating system
- **Microsoft-free**: No PowerShell or Windows dependencies
- **Accessible**: Easy to understand and modify

### How to Contribute

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with `npm start`
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🍓 About

Created with ❤️ for Nashville families who love healthy, delicious berry bowls! This project helps kids and parents discover amazing açaí and smoothie bowl places throughout Music City.

---

**🎉 No Microsoft dependencies required! Runs on Linux, macOS, and Windows!**