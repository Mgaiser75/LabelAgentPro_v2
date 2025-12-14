# AutoLabel AI - Agency OS

**A production-ready data labeling management system featuring AI Agent pre-labeling (Gemini), human-in-the-loop workflows, and agency management dashboards.**

## 🚀 Quick Start

### Option 1: Live Demo (Local)
No installation required if you just want to test the UI logic.
1. Ensure you have Python installed.
2. Run the launcher:
   ```bash
   sh start.sh
   ```
3. Select Option 1.
4. Open `http://localhost:7860`.

### Option 2: Full Docker Deployment
For production use with persistence and backend agents.
1. Create a `.env` file (optional, or export vars):
   ```bash
   export GEMINI_API_KEY=your_google_api_key
   ```
2. Run the launcher and select Option 2 OR:
   ```bash
   docker-compose up --build -d
   ```

## ☁️ Hugging Face Spaces Deployment

This repository is configured for **Hugging Face Spaces (Docker SDK)** out of the box.

1. Create a new Space on Hugging Face.
2. Select **Docker** as the SDK.
3. Push this entire repository to the Space.
4. Add your `GEMINI_API_KEY` in the Space Settings > Variables / Secrets.
5. The App will auto-build using the root `Dockerfile` and serve the UI on port 7860.

## 📂 Project Structure

- **`App.tsx`**: Main React Application logic.
- **`services/geminiService.ts`**: Client-side AI integration for demo purposes.
- **`backend/`**: Python FastAPI backend and LangGraph agent definitions (for Docker deployment).
- **`docker-compose.yml`**: Orchestration for API, DB, Redis, and Label Studio.
- **`Dockerfile`**: optimized for serving the frontend static files.

## 🤖 Agents Included

1. **Intake Agent**: Validates incoming raw data.
2. **Pre-Label Agent**: Uses Gemini 2.5 Flash for text/image classification.
3. **Acquisition Agent**: (Backend) Autonomous browser agent to find work on platforms like Upwork/Scale.
4. **Routing Agent**: Determines if human review is needed based on confidence scores.

## 🛡️ Security Note

- The client-side demo uses `process.env.API_KEY`. In a real production build, ensure this is injected at build time or use the Python Backend (`backend/main.py`) to proxy requests to Gemini to keep keys secure.
- **Label Studio** is configured with a default password in `docker-compose.yml`. Change this for production.
