# Rotom Dex AI

A Next.js chatbot application designed to look and feel like a Pokedex. It helps users identify Pokemon and understand type matchups.

## Project Structure

The project uses Next.js with React and CSS Modules. 

- **Frontend:** Built with React in `src/app/page.tsx` using a custom CSS layout for the Pokedex UI.
- **Backend:** `src/app/api/chat/route.ts` handles the chat logic.
- **Data (RAG):** The app uses `src/data/pokemon.ts` as a local database. When a user asks about a Pokemon, the backend searches this file and sends the relevant stats to the LLM as context to ensure accurate answers.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` file in the root directory and add your OpenRouter API key:
   ```env
   OPENROUTER_API_KEY=your_api_key_here
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.
