`W[i][j]` is the weight of the edge from `i` to `j`, or `None` if there is no edge. `W[i][i]` is 0. Weights may be negative.

Return the matrix of shortest distances, with `None` where there is no path. If there is a negative cycle, return `None`.

O(V³)
