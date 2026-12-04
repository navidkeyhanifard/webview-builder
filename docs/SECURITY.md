# Security

- Website URLs must be HTTPS.
- Package names are validated before dispatch.
- The API accepts no shell commands.
- GitHub credentials remain server-side.
- Signing credentials are not part of the build request.
- WebView file access is disabled.
- Mixed content is disabled.
- Only HTTP(S), tel, mailto and geo are handled; unknown schemes are rejected.
- Build artifacts are generated on isolated CI runners.
- The existing KAI360, Keyhanifard, Separesh and KAI Chat projects are outside this project's boundary.
