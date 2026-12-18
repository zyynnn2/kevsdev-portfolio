# Security Audit Report

**Project:** kevsdev portfolio  
**Technology:** React, Vite, JavaScript, Tailwind CSS, serverless chat handlers  
**Review date:** 2026-12-17  
**Scope:** Local repository and existing build artifacts. No external sites or deployed services were tested. No files were changed during the audit; this report is the only file created.

## Executive summary

The main confirmed concern is that the public chat API can be called without an application-level rate limit, creating a risk of provider quota exhaustion or unexpected usage costs. The contact form also includes a browser-visible Web3Forms access key. The source describes that key as public, so it is treated here as an abuse-control concern rather than a leaked private credential.

No XSS, SQL injection, permissive CORS configuration, or protected-data authorization issue was confirmed in the reviewed code. Deployment response headers and host-level protections could not be confirmed from this repository.

## Findings

### 1. Public chat endpoint lacks application-level rate limiting

**Severity:** Medium  
**Status:** Confirmed  
**Affected files:** [api/chat.js](api/chat.js#L3), [server/chat-handler.js](server/chat-handler.js#L19)

**Evidence:** The Vercel function accepts public POST requests and passes request bodies to `handleChat`. The handler validates messages and limits the history to ten messages, each up to 500 characters, and model replies to 300 tokens. No server-side per-client rate limit or quota is present. The contact form's one-minute cooldown is browser-side only and does not protect this API.

**Impact:** Automated callers can repeatedly invoke the provider-backed feature and consume available quota or cause unexpected costs. The token cap reduces the cost of an individual request but does not cap request volume.

**Recommended remediation:** Add server-side rate limits and usage monitoring. Set provider spending limits where available. Enforce a maximum request body size before parsing and consider host-level function limits.

### 2. Contact form access key is exposed to browser users

**Severity:** Low  
**Status:** Confirmed exposure; key is documented as public  
**Affected file:** [src/data/profile.js](src/data/profile.js#L12); submitted from [src/components/Contact.jsx](src/components/Contact.jsx#L57)

**Evidence:** The profile module contains a Web3Forms access key, and the contact form sends it in a browser-originated POST request. The source comment identifies it as a public send-to-me key. The current `dist/` directory did not contain the key; however, a production build generated from the current source would bundle this client-side value. The key itself is intentionally omitted from this report.

**Impact:** Anyone can inspect and reuse the key to submit messages through the associated form service, potentially causing spam or exhausting service limits. No evidence was found that it grants access to private account data.

**Recommended remediation:** Apply provider-side restrictions and quotas if available, and monitor for abuse. If the key has privileges beyond form submission, revoke and replace it. Consider routing submissions through a serverless function with server-side abuse controls.

### 3. Repository does not configure common security response headers

**Severity:** Low  
**Status:** Potential risk; deployed headers not verified  
**Affected files:** No Vercel configuration was present. [netlify.toml](netlify.toml#L1) configures build and routing only.

**Evidence:** No CSP, `X-Content-Type-Options`, frame protection, or `Referrer-Policy` configuration was found in the reviewed repository. The deployed site may have headers configured outside the repository; no live response was inspected.

**Impact:** If the deployed site also lacks these protections, browser defenses against some injection, framing, and content-type attacks may be reduced. This is a hardening gap, not evidence of an exploitable vulnerability by itself.

**Recommended remediation:** Configure an appropriate Content Security Policy and other security headers in the deployment platform. Verify the effective headers on the deployed site and test the policy against required assets, including Google Fonts.

## Additional review notes

- **XSS:** No `dangerouslySetInnerHTML`, `innerHTML`, or `eval` sinks were found in the reviewed application code. Chat messages render as React text, which is escaped by React.
- **SQL injection:** Not applicable to the reviewed project; no database-backed queries or SQL endpoints were found.
- **CORS:** No permissive CORS configuration or wildcard allow-origin header was found in the repository. The default chat request uses a relative, same-origin URL.
- **Authentication and authorization:** The chat endpoint is public by design and appears to provide public portfolio chat functionality. No protected user data or privileged operations were identified.
- **Environment variables and server secrets:** `.env` is listed in `.gitignore` and is not tracked by Git. The OpenRouter key is read by server-side code and is not exposed through a `VITE_` variable. Secret values were not included in this report.
- **Dependencies:** `npm audit --offline` reported zero advisories using locally available metadata. Because it ran offline, it does not establish the current registry advisory status.
- **Vercel configuration:** `api/chat.js` follows the Vercel function convention, but the repository has no `vercel.json`; host-side settings, quotas, and deployed headers could not be verified.
- **Malformed request handling:** `api/chat.js` calls `JSON.parse` on string bodies without a local error handler. Malformed JSON may cause an unhandled function error. No evidence was found that it discloses secrets or stack traces.

## Priorities

1. Add server-side rate limits and usage controls to `/api/chat`.
2. Confirm the Web3Forms key's provider-side restrictions and monitor form abuse.
3. Configure and verify security response headers on the production deployment.
4. Add request-body size and malformed JSON handling to the serverless function.

## Limitations

This was a read-only review of the local project and existing build output. No deployed host, provider account, live response headers, or external service was tested. The dependency audit used offline metadata. Findings about Vercel runtime behavior and deployed security headers therefore require deployment-side verification.
