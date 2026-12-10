`adj[u]` lists the edges out of `u` as `[v, weight]` pairs. Vertices are numbered from 0.

Weights may be negative. Return a matrix `D`, where `D[u][v]` is the shortest distance from `u` to `v`, or `None` if there is no path. If there is any negative cycle, return `None`.

Reweight with Bellman-Ford, then run Dijkstra from each vertex.

O(VE log V)

**Not allowed:** `sorted`, `sort`
