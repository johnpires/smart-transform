# Change Log

All notable changes to **Smart Transform** are documented here.

## [0.1.0] — Initial release

First public version.

### Added
- Single shortcut (`Ctrl+Shift+.` / `Cmd+Shift+.`) that opens a QuickPick filtered by what the selection looks like.
- Detection for JWT, JSON, base64, URL-encoded text, Unix timestamps, UUIDs, hex colors, numbers, identifiers.
- JWT transformations: decode full token, decode payload only (with expiration hint).
- JSON transformations: prettify, minify, escape as string, unescape from string.
- Encoding transformations: base64 ⇄ text, base64 URL-safe encode, URL ⇄ text, HTML escape/unescape.
- Time transformations: Unix → ISO, Unix → local, Unix → relative, ISO → Unix.
- Case transformations: camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, url-slug.
- Hash transformations: MD5, SHA-1, SHA-256, SHA-512.
- Color transformations: hex → rgb(), hex → hsl() (with alpha support).
- UUID utilities: generate v4, show version/variant info.
- Configurable default action: replace in place, open in new document, or copy to clipboard.
- "Last used transformation" surfaced at the top of the picker.
