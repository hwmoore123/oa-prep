Build a key-value store whose entries expire.

- `set(key, value, now, ttl)` stores `value`. The entry is live from time `now` until just before `now + ttl`. Setting an existing key replaces its value and expiry.
- `get(key, now)` returns the value, or `-1` if the key is missing or expired.
- `count(now)` returns how many entries are live.

Calls arrive in order of non-decreasing `now`.
