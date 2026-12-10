def bfs(adj, s, t):
    parent = [None] * len(adj)
    parent[s] = s
    level = [s]
    while level:
        nxt = []
        for u in level:
            for v in adj[u]:
                if parent[v] is None:
                    parent[v] = u
                    nxt.append(v)
        level = nxt
    if parent[t] is None:
        return None
    path = [t]
    while path[-1] != s:
        path.append(parent[path[-1]])
    return path[::-1]
