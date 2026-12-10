def topological_sort(adj):
    state = [0] * len(adj)  # 0 = new, 1 = in progress, 2 = finished
    order = []

    def dfs(u):
        """Return False if there is a cycle."""
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1:
                return False
            if state[v] == 0 and not dfs(v):
                return False
        state[u] = 2
        order.append(u)
        return True

    for u in range(len(adj)):
        if state[u] == 0 and not dfs(u):
            return None
    return order[::-1]
