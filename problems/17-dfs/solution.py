def components(adj):
    seen = [False] * len(adj)

    def dfs(u, out):
        seen[u] = True
        out.append(u)
        for v in adj[u]:
            if not seen[v]:
                dfs(v, out)
        return out

    return [dfs(u, []) for u in range(len(adj)) if not seen[u]]
