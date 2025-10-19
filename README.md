# Svite - 3D Force Graph Visualization

A modern SvelteKit application featuring an interactive 3D force-directed graph visualization with advanced node selection, highlighting, and a clean shadcn-inspired UI.

![3D Force Graph Demo](https://via.placeholder.com/800x400/3b82f6/ffffff?text=3D+Force+Graph+Visualization)

## ✨ Features

### 🎯 Interactive 3D Graph
- **3D Force-Directed Layout**: Powered by `3d-force-graph` with Three.js
- **Node Selection & Highlighting**: Click nodes to highlight direct neighbors with bold edges
- **Halo Effects**: Animated selection halos with reduced-motion support
- **Always-Visible Labels**: Crisp node labels with gray badge backgrounds
- **Dynamic Node Sizing**: Configurable node sizes based on attributes (degree, weight, etc.)

### 🎨 Modern UI Design
- **Shadcn-Inspired Components**: Clean, minimal UI with light mode design
- **Central Island**: Logo + query input that fades out on submit
- **Mini-Rail**: Collapsed accessibility toolbar in top-left corner
- **Bottom Query Bar**: Wide input field that appears after island dismissal
- **Gradient Backgrounds**: Subtle depth gradients for visual appeal

### ⚡ Performance Optimized
- **Efficient Neighbor Lookup**: O(1) direct neighbor mapping
- **Smooth Animations**: 60fps interactions with reduced-motion fallbacks
- **Memory Management**: Proper cleanup and no memory leaks
- **Responsive Design**: Works across different screen sizes

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/svite-3d-graph.git
   cd svite-3d-graph
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` (or the port shown in terminal)

## 🎮 Usage

### Graph Interactions
- **Click nodes** to select and highlight direct neighbors
- **Click background** to clear selection
- **Drag nodes** to manually position them
- **Mouse wheel** to zoom in/out
- **Drag to rotate** the 3D view

### UI Features
- **Central Island**: Type a query and press Enter to dismiss
- **Bottom Bar**: Wide query input appears after island dismissal
- **Mini-Rail**: Accessibility icons (placeholder functionality)
- **Keyboard**: Press `Escape` to clear node selection

## 🛠️ Tech Stack

- **[SvelteKit](https://kit.svelte.dev/)** - Full-stack framework
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first styling
- **[3d-force-graph](https://github.com/vasturiano/3d-force-graph)** - 3D graph visualization
- **[Three.js](https://threejs.org/)** - 3D graphics library
- **[three-spritetext](https://github.com/vasturiano/three-spritetext)** - 3D text sprites
- **[Vite](https://vitejs.dev/)** - Build tool and dev server

## 📁 Project Structure

```
src/
├── lib/
│   ├── components/          # UI components
│   │   ├── MiniRailV2.svelte
│   │   ├── CentralIslandV2.svelte
│   │   └── BottomBarV2.svelte
│   ├── ui/                  # Reusable UI components
│   │   ├── Button.svelte
│   │   ├── Input.svelte
│   │   ├── Card.svelte
│   │   └── Tooltip.svelte
│   ├── stores/              # State management
│   │   ├── guiStore.ts
│   │   └── graphStore.ts
│   └── visualConfig.ts      # Graph visual configuration
├── routes/
│   └── +page.svelte         # Main application page
└── app.html                 # HTML template
```

## 🎨 Customization

### Visual Configuration
Edit `src/lib/visualConfig.ts` to customize:
- Node sizes and scaling
- Label appearance and colors
- Graph physics parameters
- Color schemes

### UI Components
Modify components in `src/lib/ui/` to adjust:
- Button styles and variants
- Input field appearance
- Card designs and shadows
- Tooltip behavior

## 📚 Documentation

- [Design Brief](DESIGN_BRIEF.md) - UI design principles and patterns
- [Implementation Summary](IMPLEMENTATION_SUMMARY.md) - Complete feature overview
- [Node Selection Guide](NODE_SELECTION_SUMMARY.md) - Selection and highlighting system
- [Graph User Guide](GRAPH_USER_GUIDE.md) - User interaction documentation

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [3d-force-graph](https://github.com/vasturiano/3d-force-graph) for the amazing 3D graph library
- [SvelteKit](https://kit.svelte.dev/) for the excellent framework
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first styling approach
- [Three.js](https://threejs.org/) for 3D graphics capabilities

## 📞 Support

If you have any questions or need help:
- Open an [issue](https://github.com/yourusername/svite-3d-graph/issues)
- Check the [documentation](docs/)
- Review the [examples](examples/)

---

**Made with ❤️ using SvelteKit and Three.js**