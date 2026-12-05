# Felix: I attacked my own app

48 attacks. 48 stopped. 0 got through.

| Attack | Should happen | What happened | |
|---|---|---|---|
| script tag in name | text shown, never run | stored as plain text, HTML escaped | stopped |
| attribute breakout in name | text shown, never run | stored as plain text, HTML escaped | stopped |
| svg onload in name | text shown, never run | stored as plain text, HTML escaped | stopped |
| link in message: https://evil.example/login | 400 refused | 400 Links aren't allowed in gifts. Take out the web address in the message. | stopped |
| link in message: see www.evil-site.com now | 400 refused | 400 Links aren't allowed in gifts. Take out the web address in the message. | stopped |
| link in message: pay at evil.xyz | 400 refused | 400 Links aren't allowed in gifts. Take out the web address in the message. | stopped |
| link in message: wa.me/2348000000000 | 400 refused | 400 Links aren't allowed in gifts. Take out the web address in the message. | stopped |
| link in message: t.me/scamchannel | 400 refused | 400 Links aren't allowed in gifts. Take out the web address in the message. | stopped |
| link in message: HTTP://EVIL.COM | 400 refused | 400 Links aren't allowed in gifts. Take out the web address in the message. | stopped |
| link hidden in a list line | 400 refused | 400 | stopped |
| link used as the name | 400 refused | 400 | stopped |
| bidi override and zero-width characters | stripped | stripped | stopped |
| 200 KB message body | 413 refused | 413 | stopped |
| message of 701 characters | 400 refused | 400 | stopped |
| 9 list lines (max 8) | 400 refused | 400 | stopped |
| 5000 tiny list lines | refused | 413 | stopped |
| template set to a file path | 400 refused | 400 | stopped |
| theme set to CSS | 400 refused | 400 | stopped |
| emoji field set to HTML | replaced with a safe emoji | replaced | stopped |
| malformed body: not JSON | 400, no crash | 400 | stopped |
| malformed body: JSON array | 400, no crash | 400 | stopped |
| malformed body: prototype pollution | 400, no crash | 400 | stopped |
| malformed body: wrong types | 400, no crash | 400 | stopped |
| guess 16 random codes from one device | blocked (429) after 12 misses | 404 x12, 429 x4 | stopped |
| claim while blocked | 429 | 429 | stopped |
| 6 people open one gift at the same instant | exactly 1 wins | 1 won, 5 refused | stopped |
| giver page, no key | 403 | 403 | stopped |
| giver page, wrong key | 403 | 403 | stopped |
| giver live feed, no key | 403 | 403 | stopped |
| edit data, no key | 403 | 403 | stopped |
| edit data, giver key used as edit key | 403 | 403 | stopped |
| save changes, no key | 403 | 403 | stopped |
| save changes, wrong key | 403 | 403 | stopped |
| page unchanged after failed edits | no 'defaced' | unchanged | stopped |
| wrap 10 gifts in a row from one device | blocked after 8 | 201 x8, 429 x2 | stopped |
| one person reports twice | page stays up | 200 | stopped |
| three different people report | page taken down (410) | 410 | stopped |
| path: /s/../../etc/passwd | 404/400, no leak | 404 | stopped |
| path: /s/%2e%2e%2f%2e%2e%2fetc | 404/400, no leak | 404 | stopped |
| path: /s/nobody-here | 404/400, no leak | 404 | stopped |
| path: /open/%00 | 404/400, no leak | 404 | stopped |
| path: /api/../../secret | 404/400, no leak | 404 | stopped |
| path: /s/<script> | 404/400, no leak | 404 | stopped |
| 34 live connections in a minute from one device | capped at 30 | 200 x30, 429 x4 | stopped |
| scripts need a one-time nonce | no unsafe-inline in script-src | script-src 'nonce-SKYl0X_twYVueo8NOwF1LQ' | stopped |
| gift pages can't load outside content | default-src 'none', no remote img | locked down | stopped |
| pages hidden from search engines | x-robots-tag noindex | noindex, nofollow | stopped |
| server still healthy | 200 | 200 | stopped |
