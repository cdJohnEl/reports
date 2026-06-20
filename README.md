# Member Reports Portal

A simple reports website for managing registered members and monthly dues payments with a password-protected admin dashboard.

## Features

- **Public Reports Page**
  - View registered members with names and serial numbers
  - View monthly dues payment status (January - December)
  - Search and filter members by name or serial number
  - Year selection for viewing dues across multiple years

- **Admin Dashboard** (Password Protected)
  - Add, edit, and delete members
  - Manage monthly dues payments
  - Toggle payment status for each month
  - Multi-year support for dues tracking

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Firebase project with Firestore enabled

### Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Firestore Database
4. Go to **Project Settings** > **Service Accounts**
5. Click **Generate new private key** and download the JSON file

For detailed setup instructions, see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

### Installation

```bash
# Install dependencies
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
# Firebase Service Account (required for production/Vercel)
# Paste your service account JSON as a single line
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account",...}'

# Optional: Custom admin password (default: admin123)
ADMIN_PASSWORD=your_secure_password
```

### Development

```bash
# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### Default Admin Password

The default admin password is: `admin123`

**Important:** Change this by setting the `ADMIN_PASSWORD` environment variable before deploying.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com/new)
3. Add the `FIREBASE_SERVICE_ACCOUNT_KEY` environment variable
4. Optionally add `ADMIN_PASSWORD` for custom password
5. Deploy

The service account key must be set as an environment variable for Vercel deployments.

## Tech Stack

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS v4** - Utility-first CSS framework
- **Firebase Admin SDK** - Firestore database integration
- **bcryptjs** - Password hashing
- **Lucide React** - Icon library

## Design

This application follows a Swiss/Minimalist design approach with:

- Clean, data-focused interface
- High contrast for accessibility (WCAG AA compliant)
- Mobile-first responsive design
- Semantic HTML with proper ARIA labels
- Keyboard navigation support
- Dark mode support

## Project Structure

```
├── app/
│   ├── admin/
│   │   ├── page.tsx          # Admin dashboard
│   │   └── api/              # Admin API routes
│   ├── api/
│   │   └── data/route.ts     # Public data API
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Public reports page
├── components/
│   ├── SearchInput.tsx       # Search component
│   ├── MembersTable.tsx      # Members table
│   └── MonthlyDuesTable.tsx  # Dues table
├── lib/
│   ├── auth.ts              # Authentication utilities
│   ├── data.ts              # Firestore data operations
│   ├── firebase.ts          # Firebase Admin setup
│   └── types.ts             # TypeScript types
└── FIREBASE_SETUP.md        # Firebase setup guide
```

## License

MIT
