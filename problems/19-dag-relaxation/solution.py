def dag_shortest_paths(adj, s):
    seen, order = [False] * len(adj), []

    def dfs(u):
        seen[u] = True
        for v, _ in adj[u]:
            if not seen[v]:
                dfs(v)
        order.append(u)

    dfs(s)
    dist = [None] * len(adj)
    dist[s] = 0
    for u in reversed(order):
        for v, w in adj[u]:
            if dist[v] is None or dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist
