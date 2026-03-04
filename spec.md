# Secure Admin Panel

## Current State
The app has a backend with an `_initializeAccessControlWithSecret` function that requires the caller to pass the correct `CAFFEINE_ADMIN_TOKEN` env var value to become admin. The frontend passes an empty string `""`, so it always fails -- callers get registered as `#user` instead of `#admin`, resulting in "could not grant admin access" errors.

## Requested Changes (Diff)

### Add
- Nothing new

### Modify
- `_initializeAccessControlWithSecret` (or equivalent init function): Remove the token comparison requirement. The first non-anonymous caller to invoke this function should unconditionally become admin. Subsequent callers become regular users.

### Remove
- Token/secret parameter from the admin initialization logic (no longer needed)

## Implementation Plan
1. Regenerate backend so that the first caller to `_initializeAccessControlWithSecret` (called with any argument, or no argument) is assigned `#admin` regardless of token value, as long as no admin has been assigned yet.
2. Keep all other backend functions identical (content CRUD, users, stats, recordVisit, etc.).
3. No frontend changes needed -- the existing "Initialize Admin Access" button already calls this function with an empty string.
