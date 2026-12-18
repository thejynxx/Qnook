# Security

Please report security problems privately through GitHub's **Report a vulnerability** button on the repository's Security tab, not in a public issue.

Useful details: your Chrome version, Qnook version, steps to reproduce, and what an attacker could do.

## Design notes

- The player bridge in the page's main world accepts only the fixed commands in `src/protocol.ts`, validates every field and ignores everything else. Both directions are validated, because any script on the page can post messages to the window.
- Qnook's UI uses a closed Shadow DOM and builds elements without HTML strings.
- The extension requests only the `storage` permission and runs only on `https://www.youtube.com/*`.
- All code ships inside the package. Qnook downloads no code and makes no network requests of its own.
