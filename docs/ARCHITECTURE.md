# WebView App Builder — Architecture

1. API validates build requests and dispatches jobs.
2. Native Kotlin Android template produces APK/AAB.
3. GitHub Actions is the isolated MVP build provider.
4. Artifacts are checksummed and retained by workflow.
5. A self-hosted isolated builder is planned for SaaS scale.

Security boundary:
- HTTPS URLs by default.
- No arbitrary shell input.
- GitHub token is server-side only.
- WebView file access and mixed content are disabled.
- tel/mailto/geo are explicitly handled; unknown schemes are rejected.
- Existing production projects are out of scope.
