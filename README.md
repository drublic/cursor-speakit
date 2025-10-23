# 🎧 Speakit MVP

A Text-to-Speech application with AI-powered summarization, built with React, TypeScript, and Firebase.

## Features

- **Content Input**: Upload PDFs or extract content from URLs
- **Text-to-Speech**: High-quality TTS with multiple voice options
- **Real-time Highlighting**: Visual word highlighting during playback
- **AI Summarization**: Generate concise summaries using AI
- **User Authentication**: Guest mode and authenticated accounts
- **Data Persistence**: Session storage for guests, Firestore for authenticated users
- **Responsive Design**: Works on desktop, tablet, and mobile

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Firebase** (Optional - for full functionality)
   - Create a Firebase project at https://console.firebase.google.com
   - Enable Authentication and Firestore
   - Update `src/firebase/config.ts` with your Firebase credentials

3. **Start Development Server**
   ```bash
   npm start
   ```

4. **Open in Browser**
   - Navigate to `http://localhost:3000`

## Usage

### Guest Mode
- Start using the app immediately without signing up
- Reading history and bookmarks are stored in browser session
- Data is lost when browser session ends

### Authenticated Mode
- Sign up with email/password or continue as guest
- Reading history and bookmarks are saved to Firestore
- Data persists across devices and sessions

### Content Input
1. **URL Input**: Paste any web URL to extract article content
2. **PDF Upload**: Upload text-based PDFs (max 10MB)

### Text-to-Speech
- **Playback Controls**: Play, pause, resume, stop
- **Speed Control**: Adjust reading speed from 0.5x to 2.0x
- **Voice Selection**: Choose from available system voices
- **Real-time Highlighting**: See which word is being spoken
- **Auto-scrolling**: Text automatically scrolls to follow playback

### AI Summarization
- Click "Summarize" button to generate AI-powered summary
- Uses Gemini 2.5 Flash model (mock implementation included)

## Technical Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Authentication**: Firebase Auth
- **Database**: Firestore
- **TTS**: Web Speech API
- **Content Extraction**: Cheerio (web), pdf-parse (PDF)
- **Icons**: Lucide React

## Project Structure

```
src/
├── components/          # React components
│   ├── LandingPage.tsx
│   ├── ReaderInterface.tsx
│   └── AuthModal.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── firebase/           # Firebase configuration
│   ├── config.ts
│   ├── auth.ts
│   └── firestore.ts
├── services/           # Business logic services
│   ├── ttsService.ts
│   └── aiService.ts
├── utils/              # Utility functions
│   ├── contentExtractor.ts
│   └── sessionStorage.ts
├── App.tsx
├── index.tsx
└── index.css
```

## Configuration

### Firebase Setup (Optional)
1. Create a Firebase project
2. Enable Authentication (Email/Password and Anonymous)
3. Enable Firestore Database
4. Update `src/firebase/config.ts` with your credentials

### Environment Variables
Create a `.env` file in the root directory:
```
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

## Browser Compatibility

- **Chrome**: Full support
- **Firefox**: Full support
- **Safari**: Full support
- **Edge**: Full support

## Limitations

- PDF support limited to text-based PDFs (no OCR)
- TTS requires modern browser with Web Speech API support
- Content extraction may not work with all websites
- AI summarization uses mock implementation (replace with real Gemini API)

## Development

### Available Scripts
- `npm start`: Start development server
- `npm build`: Build for production
- `npm test`: Run tests
- `npm eject`: Eject from Create React App

### Code Style
- TypeScript for type safety
- Functional components with hooks
- Tailwind CSS for styling
- Lucide React for icons

## Deployment

1. Build the project: `npm run build`
2. Deploy the `build` folder to your hosting service
3. Configure Firebase for production use

## License

MIT License - see LICENSE file for details.
