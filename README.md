# CostSense Budget Coach - Mobile App

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context + AsyncStorage
- **UI Components**: React Native Paper
- **Charts**: Victory Native
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Testing**: Jest + React Native Testing Library

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac only) or Android Emulator

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Backend Connection

The mobile app connects to the backend API. Update `lib/api.ts` if needed:

**For iOS Simulator:**
```typescript
const API_URL = 'http://localhost:8000/api/v1'
```

**For Android Emulator:**
```typescript
const API_URL = 'http://10.0.2.2:8000/api/v1'
```

**For Physical Device:**
```typescript
const API_URL = 'http://YOUR_COMPUTER_IP:8000/api/v1'
// Example: 'http://192.168.1.100:8000/api/v1'
```

### 3. Start Backend Server

Make sure the backend is running (in separate terminal):
```bash
cd ../costsense-backend
npm run dev
```

Backend will start at `http://localhost:8000`

### 4. Start Mobile App

```bash
# Start Expo dev server
npx expo start

# Then press:
# - 'i' for iOS simulator
# - 'a' for Android emulator
# - Scan QR code for physical device
```

### 5. Login

After seeding the backend database, use these credentials:
- Email: `test@example.com`
- Password: `password123`

## Development

\`\`\`bash
# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

\`\`\`env
API_URL=http://localhost:3000/api
EXPO_PROJECT_ID=your-project-id
\`\`\`
