# AgriGuard Design Guidelines

## Design Approach
**Reference-Based Approach** - Drawing inspiration from healthcare platforms like Headspace for mental wellness, mixed with agricultural tools like FarmLogs for data visualization. The design balances emotional support with practical functionality.

## Core Design Principles
- **Trust & Accessibility**: Clean, reassuring interface that builds farmer confidence
- **Regional Sensitivity**: Design elements that respect Indian agricultural communities
- **Crisis-Aware UX**: Immediate access to support features without overwhelming users

## Color Palette

### Primary Colors
- **Earth Green**: 120 35% 45% - Primary brand color representing agriculture and growth
- **Calm Blue**: 200 40% 60% - Secondary color for trust and mental wellness features
- **Warm Neutral**: 25 15% 85% - Background and card colors

### Dark Mode
- **Deep Earth**: 120 20% 15% - Dark primary
- **Midnight Blue**: 200 25% 20% - Dark secondary  
- **Charcoal**: 0 0% 12% - Dark backgrounds

### Accent Colors
- **Alert Orange**: 15 85% 55% - Crisis alerts and urgent notifications
- **Success Green**: 140 60% 50% - Positive outcomes and confirmations

## Typography
- **Primary**: Inter (Google Fonts) - Clean, readable for data and interface text
- **Secondary**: Poppins (Google Fonts) - Friendly, approachable for headings and mental health content
- **Sizes**: Base 16px, Scale: 14px, 16px, 18px, 24px, 32px, 48px

## Layout System
**Tailwind Spacing**: Consistent use of units 2, 4, 6, 8, 12, 16 for padding, margins, and spacing (p-4, m-8, gap-6, etc.)

## Component Library

### Navigation
- **Header**: Fixed top navigation with crisis hotline button always visible
- **Bottom Nav**: Mobile-first with 5 key sections: Dashboard, Alerts, Chat, Marketplace, Profile
- **Sidebar**: Desktop sidebar with collapsible sections

### Data Displays
- **Climate Cards**: Gradient backgrounds (Earth Green to Calm Blue) with weather icons
- **Mental Health Meters**: Circular progress indicators with color-coded wellness levels
- **Alert Banners**: Orange-tinted cards with clear action buttons

### Forms & Inputs
- **Regional Language Toggle**: Prominent Hindi/English switcher
- **Voice Input**: Microphone button on text inputs for accessibility
- **Crisis Forms**: Simplified, single-step designs with large touch targets

### Support Features
- **Chat Interface**: WhatsApp-inspired design with regional language support
- **Anonymous Forum**: Card-based layout with soft shadows and rounded corners
- **Emergency Contact**: Large, prominent red button always accessible

## Visual Treatment
- **Gradients**: Subtle earth-to-sky gradients (Earth Green to Calm Blue) for hero sections and climate cards
- **Background**: Warm neutral base with subtle texture suggestions of farmland
- **Contrast**: High contrast for accessibility, especially in crisis scenarios

## Images
### Hero Section
- Large hero image showing diverse Indian farmers in fields with technology integration
- Overlay with gradient from transparent to Earth Green 120 35% 45% 40% opacity

### Dashboard Cards
- Small icons representing weather, crops, and mental wellness
- Community photos showing farmers supporting each other
- Infographic-style illustrations for mental health tips

### Marketplace Section
- Product images with clean white backgrounds
- Trust badges and certification icons

## Animations
**Minimal Use**: Subtle fade-ins for alerts and smooth page transitions. No distracting animations that could interfere with crisis situations.

## Mobile-First Considerations
- **Touch Targets**: Minimum 44px for all interactive elements
- **Thumb-Friendly**: Bottom navigation and primary actions within thumb reach
- **Offline Indicators**: Clear visual feedback when connectivity is limited
- **Battery-Conscious**: Dark mode default to preserve battery life