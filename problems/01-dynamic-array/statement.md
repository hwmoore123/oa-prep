Build a resizable array from fixed-size blocks. Make one with `[None] * capacity`, and double it when full.

- `append(x)`: add to the end, amortized O(1)
- `pop()`: remove and return the last item, or `None` if empty
- `get(i)`, `set(i, x)`: O(1)
- `size()`: number of items

**Not allowed:** `append`, `pop`, `extend`, `insert`
