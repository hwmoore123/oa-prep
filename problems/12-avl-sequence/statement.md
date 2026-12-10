Build a list stored as a balanced tree, ordered by position. Each operation except `to_list` takes O(log n). Every index given is valid.

- `insert_at(i, x)`: put `x` at index `i` and shift later items right
- `get_at(i)`: the item at index `i`
- `delete_at(i)`: remove the item at index `i`
- `to_list()`: all items in order
- `height()`: edges on the longest path down from the root. One node has height 0.
