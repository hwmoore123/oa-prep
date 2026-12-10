Items are numbered 0 to `n - 1`, and each starts in its own group. Use union by size and path compression.

- `union(a, b)`: merge the groups. Return `True`, or `False` if already together.
- `connected(a, b)`: whether they are in the same group
- `size(a)`: the size of the group containing `a`
