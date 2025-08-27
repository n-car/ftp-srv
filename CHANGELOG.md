# Changelog

All notable changes for the forked package `@n-car/ftp-srv`.

## 4.6.3-fork.2 - 2025-08-27
### Security
- Removed vulnerable transient dependency `ip` and replaced usage with internal wrapper over `ipaddr.js` (`src/helpers/ip-wrapper.js`). Currently only equality comparison is required by the codebase (active/passive connector host matching).

### Fixes / Maintenance
- Reworked `FileSystem._resolvePath` to enforce POSIX-style client paths consistently across platforms while preventing directory traversal above the root.
- Adjusted test expectations to reflect POSIX client path contract; added Windows-safe conditional for CHMOD integration test (POSIX mode bits unreliable on win32).

### Notes
- Future parity helpers from original `ip` (e.g., CIDR, private/public checks) can be added to the wrapper if needed.
- Recommend pinning this version via git tag instead of branch reference for reproducible builds.
