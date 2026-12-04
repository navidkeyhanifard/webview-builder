# Build Pipeline

MVP provider: GitHub Actions.

Flow:
API -> validation -> workflow dispatch -> isolated runner -> template rendering -> Gradle -> debug APK + release AAB -> SHA-256 -> artifact upload.

Android baseline is pinned to AGP 9.5.0, Gradle 9.6.0, JDK 17, compile/target SDK 37 and Build Tools 36.0.0. Android's official AGP 9.5 documentation states that these are the default/minimum compatible versions and that API 37 is the maximum supported API level. See the official Android documentation before changing the baseline.

Release signing is intentionally disabled in MVP. Keystores must never be stored in Git or sent as ordinary build inputs.
