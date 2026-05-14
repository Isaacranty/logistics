# Logistics Dashboard

A modern logistics tracking dashboard built with React, Vite, and Tailwind CSS.

## Features

- Real-time shipment tracking
- Responsive design
- Fast development with Vite
- Production-ready setup

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file based on `.env.example`:

```bash
cp .env.example .env.local
```

### Development

Start the development server:

```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.

### Build

Create an optimized production build:

```bash
npm run build
```

### Preview

Preview the production build locally:

```bash
npm run preview
```

## Code Quality

### Linting

Check for code issues:

```bash
npm run lint
```

Fix linting issues automatically:

```bash
npm run lint:fix
```

### Formatting

Format code with Prettier:

```bash
npm run format
```

## Project Structure

```
logistics-dashboard/
├── index.html              # HTML entry point
├── main.jsx               # React entry point
├── logistics-dashboard.jsx # Main dashboard component
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind CSS configuration
├── postcss.config.js      # PostCSS configuration
└── package.json           # Project dependencies
```

## Technologies

- **React** 19.2+ - UI framework
- **Vite** 8.0+ - Build tool and dev server
- **Tailwind CSS** 3.4+ - Utility-first CSS framework
- **ESLint** - Code linting
- **Prettier** - Code formatting

## Environment Variables

Configure via `.env.local`:

- `VITE_API_BASE_URL` - Backend API URL
- `VITE_APP_ENV` - Application environment
- `VITE_ENABLE_MOCK_DATA` - Use mock data for development

## License

ISC
