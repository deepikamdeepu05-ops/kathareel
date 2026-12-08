# KathaReel — AI-Powered Kannada & English Folk-Tale Reel Maker

KathaReel is a full-stack MERN + Microsoft Azure AI storytelling application that transforms Kannada and English folk tales into illustrated audio stories and 9:16 vertical video reels (`720 × 1280` WebM).

---

## 1. Problem Statement

Traditional Kannada folk tales are gradually being forgotten by children who primarily consume short-form digital content. KathaReel bridges cultural heritage and modern media for **children, parents, teachers, and storytellers**.

## 2. Objectives

- Preserve Kannada and Indian folk tales in an engaging, child-friendly digital format.
- Automatically segment folk tales into 5–8 illustrated scenes with narration and subtitles.
- Support both **Kannada (`kn-IN`)** and **English (`en-IN`)** storytelling.
- Provide a complete Story Editor and 9:16 vertical Reel Preview with downloadable WebM export.
- Run seamlessly both with Microsoft Azure AI + MongoDB **and** in full **Demo Mode** without external credentials.

## 3. Features

- **Landing Page**: Hero folk-art illustration, How It Works, Features, and live Sample Story preview.
- **Dashboard**: Real saved story & scene statistics, search, language filtering (`All`, `Kannada`, `English`), and quick actions.
- **Create Reel**: Form with Kannada/English sample loaders, categories, target durations (`30s / 60s / 90s`), and art styles (`Indian Folk Art`, `Watercolor`, `Cartoon`, `Storybook`).
- **AI Storyboard & Art**: Splits user-entered text into 5–8 scenes via Azure OpenAI or the built-in local story-processing engine, and generates distinct SVG folk-art illustrations per scene.
- **Voice Narration**: Microsoft Azure AI Speech SDK (`kn-IN-SapnaNeural`, `en-IN-NeerjaNeural`) when configured, with real browser `SpeechSynthesis` fallback.
- **Story Editor**: Edit scene titles, narration, subtitles, and durations; regenerate individual illustrations; add, delete, and reorder scenes; persist changes.
- **Reel Preview & Export**: 9:16 (`720 × 1280`) HTML Canvas player with title screen, smooth transitions, subtitles, moral screen, and `MediaRecorder` WebM download.
- **My Stories**: Search, filter by language, expand scene previews, open in editor/preview, or delete stories.

## 4. Technology Stack

- **Frontend**: React.js (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, HTML5 Canvas & `MediaRecorder` API, Web Speech API (`SpeechSynthesis`).
- **Backend**: Node.js, Express.js, REST APIs.
- **Database**: MongoDB + Mongoose (with automatic local persistent JSON fallback when `MONGODB_URI` is not configured or unreachable).
- **Cloud / AI**: Microsoft Azure OpenAI, Microsoft Azure AI Speech SDK, Microsoft Azure Blob Storage (all optional).

## 5. Architecture & Folder Structure

```
kathareel/
├── client/                  # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/      # Navbar, Layout, FolkHeroIllustration
│   │   ├── hooks/           # useNarration (Azure audio + SpeechSynthesis fallback)
│   │   ├── pages/           # Landing, Dashboard, CreateReel, StoryEditor, ReelPreview, MyStories
│   │   ├── services/        # Axios API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── vite.config.js       # Proxies /api and /generated to Express (:5000)
├── server/                  # Express backend
│   ├── config/              # MongoDB connection + storage mode detection
│   ├── controllers/         # REST route handlers
│   ├── middleware/          # Error & 404 handlers
│   ├── models/              # Mongoose Story & Scene schemas
│   ├── routes/              # /api/* routes
│   ├── services/            # azureOpenAIService, azureSpeechService, azureStorageService, imageService
│   ├── utils/               # storyRepository (MongoDB + JSON fallback + sample seeding)
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 6. Installation & Setup

### Prerequisites
- Node.js v18+ (tested on Node v24)
- npm v9+
- Optional: MongoDB (local or MongoDB Atlas)
- Optional: Microsoft Azure OpenAI, Azure AI Speech, Azure Blob Storage

### Install Dependencies

```bash
npm run install:all
```

### Environment Configuration

Copy `.env.example` to `.env` in the project root (optional for Demo Mode):

```env
PORT=5000
MONGODB_URI=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_API_KEY=
AZURE_OPENAI_DEPLOYMENT=
AZURE_SPEECH_KEY=
AZURE_SPEECH_REGION=
AZURE_STORAGE_CONNECTION_STRING=
AZURE_STORAGE_CONTAINER=
```

### MongoDB Setup (Optional)
- Set `MONGODB_URI` in `.env` (e.g., `mongodb://127.0.0.1:27017/kathareel` or your Atlas URI).
- If `MONGODB_URI` is empty or unreachable, KathaReel automatically switches to **Local Persistent JSON Mode** (`server/data/stories.json`) and displays the active storage mode in the UI.

### Azure Setup (Optional)
- **Azure OpenAI**: Provide `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_API_KEY`, and `AZURE_OPENAI_DEPLOYMENT`.
- **Azure AI Speech**: Provide `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION`.
- **Azure Blob Storage**: Provide `AZURE_STORAGE_CONNECTION_STRING` and `AZURE_STORAGE_CONTAINER`.
- Without these keys, KathaReel runs in **Demo Mode** using the local story-processing engine, local SVG folk-art illustration generator, local file serving (`/generated`), and browser `SpeechSynthesis`.

## 7. Running the Application

Start both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) together:

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## 8. API Endpoints

- `GET /api/health` — Service status, storage mode, and active AI providers
- `POST /api/stories` — Create a new story
- `GET /api/stories` — List stories (supports `?search=` and `?language=`)
- `GET /api/stories/:id` — Get story by ID
- `PUT /api/stories/:id` — Update story & scenes
- `DELETE /api/stories/:id` — Delete story
- `POST /api/stories/:id/generate-scenes` — Split story into 5–8 scenes
- `POST /api/stories/:id/generate-images` — Generate/regenerate scene illustrations
- `POST /api/stories/:id/generate-audio` — Generate Azure Speech audio (or report browser fallback)
- `PUT /api/stories/:id/scenes/:sceneId` — Update a single scene
- `DELETE /api/stories/:id/scenes/:sceneId` — Delete a single scene

## 9. Testing Workflow

1. Open `http://localhost:5173`.
2. Click **Create Your First Reel** → load **Sample Kannada Story** or enter your own tale.
3. Click **Generate My Reel** and verify scenes & illustrations appear in the **Story Editor**.
4. Edit narration/subtitles, click **Play Narration**, regenerate an illustration, and click **Save Changes**.
5. Click **Preview & Export Reel**, play the 9:16 vertical reel, and click **Download Reel (WebM)**.
6. Open **My Stories** and **Dashboard** to confirm persistence across reloads.
