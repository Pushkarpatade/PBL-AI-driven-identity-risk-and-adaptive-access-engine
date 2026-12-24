# Blog CMS prototype

This repository currently implements a small blog CMS with a static HTML interface and an Express/MongoDB server. Despite the repository name, the checked-in application does not implement identity-risk scoring or adaptive access control.

## Architecture

```text
index.html (browser UI)
        |
Express JSON API (server.js)
        |
MongoDB posts collection
```

The server seeds sample posts when the collection is empty. MongoDB access is configured with the `MONGODB_URI` environment variable.

## Run locally

1. Install Node.js and MongoDB access.
2. Set `MONGODB_URI` in your shell or local environment.
3. Run:

   ```bash
   npm install
   npm start
   ```

The demo server listens on port 3000.

## Scope and security

This is a basic CMS demo, not an identity or access-management system. Review and harden authentication, authorization, input handling, and deployment settings before any real use. Keep database credentials out of source control and rotate any credential that has previously been committed.
