# Agent badges

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/preview-light.png">
  <img src="docs/preview-dark.png" alt="The four badge styles, color by model, and badges in the sidebar" width="810">
</picture>

The picture is rendered from the plugin's own drawing component, with made-up workspaces.

## Install

```sh
paseo plugin install git:smb/paseo-agent-badges
```

MIT licensed. Requires Paseo 0.23.0 or later.

## What it shows

Agent badges shows each workspace's agent provider, runtime model, and thinking level in the sidebar. It keeps up to two distinct combinations visible and counts any additional combinations.

Settings > Plugins offers four styles: plain text, tinted pill (default), outline, and compact with bars for the thinking level. Colors follow the provider (default) or the model family; the text style has no color.

The badges use the runtime model and thinking level when available, so they reflect what the agent is actually using instead of only its configured settings.

## Providers and models

Every provider Paseo can run works, built-in, ACP, or custom. The model name comes from Paseo's model catalog, without vendor prefixes, so the same model reads the same across providers. If the catalog does not list a model, the name is formatted from its ID.

Colors by provider are fixed for Paseo's built-in providers and the best known ACP agents; any other provider gets a stable color derived from its ID. Colors by model follow the model family (Opus, Sonnet, Sol, Gemini, Qwen and so on), with the same stable fallback. Thinking levels the compact style does not know stay as words.

## Author

smb <smb@smb.wtf>
