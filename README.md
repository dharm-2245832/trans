# Transcripto AI

A complete production-ready AI Video & Audio Transcription Web App using React and FastAPI.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Vite, Axios, React Router, Framer Motion
- **Backend**: Python FastAPI, Whisper (faster-whisper), FFmpeg
- **Database**: MongoDB (via Motor)

## Features
- Upload video (MP4, MOV) or audio (WAV, MP3) files up to 500MB.
- Automatic transcription and subtitle generation using faster-whisper.
- Dashboard for viewing transcription history and deleting old transcripts.
- Download transcripts as TXT or SRT files.
- Modern Dark SaaS UI with glassmorphism effects.

## Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB instance running locally or cloud (Atlas)
- FFmpeg installed on your machine (for local backend development)

## Setup and Running Locally

### Backend Setup
1. `cd backend`
2. Create virtual environment (optional): `python -m venv venv` and `source venv/bin/activate`
3. Install requirements: `pip install -r requirements.txt`
4. Copy `.env.example` to `.env` and set your MongoDB URI:
   `cp .env.example .env`
5. Run the server: `python app/main.py`
   Backend will run at `http://localhost:8000`

### Frontend Setup
1. `cd frontend`
2. Install dependencies: `npm install`
3. Create a `.env` file in the frontend folder with your backend API URL (optional if running locally on 8000):
   `VITE_API_URL=http://localhost:8000/api`
4. Run the dev server: `npm run dev`
   Frontend will run at `http://localhost:5173`

## Running via Docker
You can run the entire stack (Frontend, Backend, MongoDB) using Docker Compose:
```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`

## Deployment Guidelines
- **Frontend**: Designed to be deployed on Vercel. A `vercel.json` is provided in the `frontend` directory.
- **Backend**: Designed to be deployed on Railway using the provided `Dockerfile`. Ensure you provide `MONGODB_URL` and `ALLOWED_ORIGINS` in Railway environment variables.
