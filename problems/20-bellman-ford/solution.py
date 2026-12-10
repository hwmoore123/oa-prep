def bellman_ford(adj, s):
    dist = [None] * len(adj)
    dist[s] = 0
    for _ in range(len(adj)):
        changed = False
        for u in range(len(adj)):
            if dist[u] is None:
                continue
            for v, w in adj[u]:
                if dist[v] is None or dist[u] + w < dist[v]:
                    dist[v] = dist[u] + w
                    changed = True
        if not changed:
            return dist
    return None  # still improving after n rounds: negative cycle
