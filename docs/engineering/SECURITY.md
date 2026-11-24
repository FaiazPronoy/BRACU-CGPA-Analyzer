# Security

**Assets.** A student's grades, held only in their browser.

**Trust boundaries.** The uploaded PDF and any restored backup are untrusted input.

| STRIDE | Threat | Control |
|---|---|---|
| Spoofing | A fake copy of the site | HTTPS from GitHub Pages. No credentials exist to steal |
| Tampering | A crafted backup | `readBackup` validates every row and limits size |
| Repudiation | Not applicable | No shared state or accounts |
| Information disclosure | Grades sent elsewhere | No upload code. CSP `connect-src` allows only the site and font hosts |
| Denial of service | A huge PDF or backup | Backup limit of 2 MB. The reader stops at 12 pages |
| Elevation of privilege | Script injection through a course title | React escapes text. CSP `script-src 'self'` blocks inline script |

**OWASP Top 10:2025.** Most categories concern servers and do not apply. Relevant here: A02 Security Misconfiguration (CSP), A03 Software Supply Chain Failures (lockfile, `npm audit`), A05 Injection (escaping), A10 Mishandling of Exceptional Conditions (damaged data and failed parsing).

**Not covered.** Anyone using the same browser profile can read the grades, because localStorage is not encrypted. `style-src` allows inline styles because React style attributes need them. Clickjacking headers cannot be set on GitHub Pages.
