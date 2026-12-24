# Signal Studio

A release idea machine for independent song and short-film creators. Enter a concept, choose a tone and audience, and generate three YouTube titles, a description and hashtags. Generate again for another direction or copy individual sections.

## Run

Install Node.js 18 or newer. Start the app with

    node server.js

Open http://localhost:3017. The **AI setup** panel is open by default.

## OpenRouter

1. Create a key at https://openrouter.ai/keys.
2. Select **OpenRouter** in AI setup and paste the key into the password field.
3. Enter a concept, choose tone and audience, then click **Generate with AI**.

The default model is openrouter/free. Availability and quotas depend on OpenRouter. The key stays in the page's memory and is sent to the local Node server for requests. It is not saved to project files or browser storage.

## Ollama option

Install Ollama from https://ollama.com, start it, then download the model with

    ollama pull llama3.2

Select **Ollama (local)** in AI setup and click **Generate with AI**. No key is needed. Set AI_MODEL to use another model.

For unattended local use, OPENROUTER_API_KEY can also be set in the server environment. AI_PROVIDER sets the default selection.

## Demo preview

**Preview demo kit** uses local templates and requires no model. Opening index.html directly only supports this preview. Live generation requires the Node server at http://localhost:3017. GitHub's file viewer and static GitHub Pages cannot run the Node API.

## Built with

HTML, CSS, vanilla JavaScript and a Node HTTP server. The server sends the concept, tone and audience to the selected model and returns a structured release kit.
