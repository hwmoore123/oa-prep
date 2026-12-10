`adj[u]` lists the edges out of `u` as `[v, weight]` pairs. Vertices are numbered from 0.

Weights may be negative. Return a list of the shortest distance from `s` to each vertex. Use `None` for vertices it can't reach. If `s` can reach a negative cycle, return `None` instead.

O(VE)
