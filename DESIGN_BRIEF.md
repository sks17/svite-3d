# Design Brief: Modern Minimal Interface
## Inspired by Award-Winning Design Systems (Linear, Notion, Figma)

### Why This Works
Modern award-winning interfaces prioritize **clarity through restraint**. Current trends favor generous white space, subtle depth cues, and restrained gradients that suggest sophistication without overwhelming content. This approach reduces cognitive load, improves accessibility, and creates interfaces that feel both professional and approachable. The emphasis on subtle depth and minimal navigation allows the 3D graph to remain the hero element while providing intuitive access to controls.

---

## Core Design Patterns

### 1. **Generous White Space & Breathing Room**
- Ample padding and margins create visual hierarchy
- Content feels uncluttered and focused
- Improves scanning and reduces cognitive load

### 2. **Subtle Depth via Soft Shadows & Gradients**
- Layered elevation suggests interaction hierarchy
- Soft, directional shadows create natural depth
- Restrained gradients add sophistication without distraction

### 3. **Off-White Surfaces with Warm Undertones**
- Warmer than pure white, more inviting
- Creates subtle contrast without harsh edges
- Maintains accessibility while adding visual interest

### 4. **Calm Micro-Interactions**
- Gentle transitions that feel responsive
- Reduced-motion fallbacks for accessibility
- Interactions feel intentional, not flashy

### 5. **Crisp Typography Scale**
- Clear hierarchy with sufficient contrast
- Readable at all sizes
- Consistent spacing and line heights

### 6. **Minimal Navigation Patterns**
- Collapsed by default, expand on demand
- Clear visual affordances
- Non-intrusive positioning

---

## Color Palette (Light Mode)

### **Surface Colors**
- **Primary White**: `#fefefe` (warm, slightly off-white)
- **Secondary Surface**: `#f8f9fa` (subtle gray undertone)
- **Background**: `#ffffff` (pure white for contrast)

### **Neutral Grays**
- **Text Primary**: `#1a1a1a` (near-black for readability)
- **Text Secondary**: `#6b7280` (medium gray for hierarchy)
- **Borders**: `#e5e7eb` (light gray, subtle separation)

### **Accent & States**
- **Focus/Active**: `#3b82f6` (blue, high contrast)
- **Success**: `#10b981` (green, subtle)
- **Warning**: `#f59e0b` (amber, gentle)

---

## Spacing Scale
- **xs**: 4px (micro spacing)
- **sm**: 8px (small padding)
- **md**: 16px (standard spacing)
- **lg**: 24px (section spacing)
- **xl**: 32px (major spacing)
- **2xl**: 48px (hero spacing)

---

## Shadow Tokens
- **Subtle**: `0 1px 2px rgba(0,0,0,0.05)`
- **Soft**: `0 4px 6px rgba(0,0,0,0.07)`
- **Medium**: `0 8px 16px rgba(0,0,0,0.1)`
- **Elevated**: `0 12px 24px rgba(0,0,0,0.12)`

---

## UI Region Specifications

### **Central Island (Splash/Query)**
- **Scale**: Max-width 480px, centered with generous margins
- **Surface**: Primary white (`#fefefe`) with soft shadow
- **Shadow**: Medium elevation for prominence
- **Motion**: Gentle fade-in with scale (0.95 → 1.0)
- **Focus States**: Blue ring on input, subtle button hover
- **Typography**: Large, clear hierarchy with proper contrast

### **Left Mini-Rail (Collapsed Default)**
- **Footprint**: 40px square, minimal visual weight
- **Positioning**: Top-left, 16px margin from edges
- **Iconography**: Simple, recognizable symbols (emoji or minimal icons)
- **Hover/Focus**: Subtle background change, tooltip labels
- **Expand State**: Smooth width transition, rounded corners

### **Bottom Query Bar (Post-Submit)**
- **Width**: Nearly full-width with 16px margins
- **Container**: Off-white background with subtle border
- **Input**: Clean, borderless design with focus ring
- **Separators**: Minimal visual separation from graph
- **Animation**: Slide-up from bottom with fade-in

### **Graph Background & Canvas**
- **Background**: Subtle radial gradient from center
  - Center: `#ffffff` (pure white)
  - Edges: `#f8f9fa` (warm off-white)
- **Margin**: Generous 48px outer margin for "framed" feel
- **Depth**: Very subtle depth suggestion without distraction
- **Integration**: Seamless transition with UI elements

---

## Interaction Principles

### **Reduced Motion Support**
- All animations respect `prefers-reduced-motion`
- Instant state changes when motion is disabled
- Focus remains on functionality over decoration

### **Focus Management**
- Clear focus indicators with blue accent
- Logical tab order through interface
- Keyboard navigation for all interactive elements

### **Accessibility Standards**
- WCAG AA contrast ratios maintained
- Sufficient touch targets (44px minimum)
- Screen reader friendly with proper ARIA labels

---

## Implementation Notes

- **Framework Agnostic**: Specifications work with any CSS framework
- **Performance First**: Subtle effects, no heavy animations
- **Scalable**: Design tokens support easy theming and updates
- **Consistent**: All elements follow the same visual language
