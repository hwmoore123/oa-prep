`adj[u]` lists the edges out of `u` as `[v, weight]` pairs. Vertices are numbered from 0.

Weights are never negative. Return a list of the shortest distance from `s` to each vertex. Use `None` for vertices it can't reach. Write your own heap.

O((V + E) log V)

**Not allowed:** `sorted`, `sort`
