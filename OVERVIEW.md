# Agent badges

Agent badges shows the provider, model, and thinking level used by agents in each workspace. It reads Paseo's agent directory and refreshes the sidebar badges every five seconds.

The plugin requires Paseo 0.23.0 or later. Under Settings > Plugins you pick one of four styles (text, pill, outline, compact) and whether colors follow the provider or the model. It sends no data outside Paseo.

## Providers and models

Every provider Paseo can run works, built-in, ACP, or custom. The model name comes from Paseo's model catalog, without vendor prefixes, so the same model reads the same across providers. If the catalog does not list a model, the name is formatted from its ID.

Colors by provider are fixed for Paseo's built-in providers and the best known ACP agents; any other provider gets a stable color derived from its ID. Colors by model follow the model family (Opus, Sonnet, Sol, Gemini, Qwen and so on), with the same stable fallback. Thinking levels the compact style does not know stay as words.
