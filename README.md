# Signal Studio

A release idea machine for independent song and short-film creators. Enter a concept, choose a tone and audience, and generate three YouTube titles, a description and hashtags. Generate again for another direction or copy individual sections.

## Run

Install Node.js 18 or newer. Start the app with

    node server.js

Open http://localhost:3000. The default AI provider is Ollama. Install Ollama from https://ollama.com, start it, then download the model with

    ollama pull llama3.2

Click **Generate with AI**. Ollama runs the model locally and needs no API key. Set the environment variable AI_MODEL to use another installed model.

## OpenRouter option

Create a key at https://openrouter.ai/keys. In PowerShell, set the variables for the current terminal and start the server

    $env:AI_PROVIDER = "openrouter"
    $env:OPENROUTER_API_KEY = "your-key"
    node server.js

The default OpenRouter model is openrouter/free. Free availability and quotas depend on the provider. Set AI_MODEL to use a specific model. Keep the key in the server environment and out of project files.

## Demo preview

**Preview demo kit** uses local templates and requires no model. Opening index.html directly also supports this preview. Live generation requires the Node server and a configured provider.

## Built with

HTML, CSS, vanilla JavaScript and a Node HTTP server. The server sends the concept, tone and audience to the selected model and returns a structured release kit.
