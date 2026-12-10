Build a balanced search tree that also stores subtree sizes. Every operation takes O(log n).

- `insert(key)`: ignore duplicates
- `rank(key)`: how many keys are less than `key`
- `count(lo, hi)`: how many keys are from `lo` to `hi`, including both
- `height()`: edges on the longest path down from the root. One node has height 0.

**Not allowed:** `sorted`, `sort`
