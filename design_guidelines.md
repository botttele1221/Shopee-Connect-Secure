# Design Guidelines: Shopee Login Page with Permissions

## Design Approach
**Reference-Based: Shopee Platform**
Replicate Shopee's authentic mobile-first login experience with their distinctive visual language: bold typography, rounded corners, clean forms, and prominent CTAs. Draw from Shopee's mobile app and web login flows for layout patterns and interaction models.

## Typography

**Font Family**: Inter or SF Pro for clean, modern readability
- **Page Title**: 28px/32px, Bold (e.g., "Selamat datang kembali!")
- **Form Labels**: 14px, Medium weight
- **Input Text**: 16px, Regular (prevents mobile zoom)
- **Buttons**: 16px, Semibold
- **Helper Text**: 12px, Regular
- **Links**: 14px, Medium

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 for consistency
- Container padding: p-4 on mobile, p-6 on desktop
- Form field spacing: mb-4
- Section gaps: space-y-6
- Button padding: px-8 py-3

**Container Structure**:
- Max-width: 400px centered for login form
- Full-width on mobile with side padding
- Vertical centering on desktop viewports

## Component Library

### Header
- Shopee wordmark/logo (centered)
- Language toggle (ID/EN) - top right corner
- Clean, minimal header with pb-8 spacing

### Login Form Card
- Rounded-lg border with subtle shadow
- White background, p-6 padding
- Phone/Email input with country code selector (+62 dropdown)
- Password input with show/hide toggle icon
- "Lupa?" (Forgot password) link aligned right
- Primary login button: full-width, rounded-lg, py-3

### Social Login Section
- Divider with "ATAU" (OR) text centered
- Three buttons in grid: Facebook | Google | Apple
- Icon + text layout, outlined style with rounded borders
- grid-cols-3 on desktop, stacked on mobile

### Permission Cards (2 cards stacked)
**Location Permission Card**:
- Icon (map pin) + heading + description
- "Izinkan Akses" button (full-width)
- Status indicator: granted/denied/not requested
- Rounded border, p-4 padding

**Camera Permission Card**:
- Icon (camera) + heading + description  
- "Izinkan Kamera" button (full-width)
- Status indicator with same pattern
- Same styling as location card

### QR Login Option
- Toggle tab or button: "Login dengan QR"
- QR code mockup (centered, 200x200px)
- Instructions text below
- "Kembali" (Back) link

### Footer Links
- Horizontal list: Bantuan | Privasi | Syarat & Ketentuan
- Copyright text: "© 2024 Shopee"
- Center-aligned, text-sm, muted styling

## Form Specifications

**Input Fields**:
- Height: h-12
- Rounded corners: rounded-lg
- Border: 1.5px solid
- Padding: px-4
- Focus state: ring pattern with 2px width
- Error state: red border + error text below (text-sm)

**Buttons**:
- Primary: full-width, rounded-lg, h-12, semibold text
- Secondary (social): outlined, h-11, medium text with icon
- Permission buttons: full-width, h-10, medium weight

## Layout Flow (Top to Bottom)

1. Header with logo + language toggle
2. Welcome heading + subtitle
3. Login form card (phone/email + password)
4. Social login options (3-column grid)
5. QR login toggle option
6. Permission request cards (stacked, mt-8)
7. Footer links (mt-12)

## Responsive Behavior

- **Mobile (default)**: Single column, full-width components with side padding
- **Desktop (md:)**: Centered 400px container, increased spacing, side-by-side layouts for certain elements

## Critical Details

- Input fields prevent mobile zoom (16px minimum font size)
- Touch targets minimum 44x44px for mobile usability
- Permission cards show real-time status updates
- Form validation appears inline below fields
- No page transitions or animations - instant feedback only
- Bilingual support: default Bahasa Indonesia, English toggle available