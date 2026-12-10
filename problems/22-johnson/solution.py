def push(heap, item):
    heap.append(item)
    i = len(heap) - 1
    while i > 0 and heap[i] < heap[(i - 1) // 2]:
        p = (i - 1) // 2
        heap[i], heap[p] = heap[p], heap[i]
        i = p


def pop_min(heap):
    heap[0], heap[-1] = heap[-1], heap[0]
    item = heap.pop()
    i = 0
    while True:
        small = i
        for c in (2 * i + 1, 2 * i + 2):
            if c < len(heap) and heap[c] < heap[small]:
                small = c
        if small == i:
            return item
        heap[i], heap[small] = heap[small], heap[i]
        i = small


def dijkstra(adj, s):
    dist = [None] * len(adj)
    heap = [(0, s)]
    while heap:
        d, u = pop_min(heap)
        if dist[u] is not None:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if dist[v] is None:
                push(heap, (d + w, v))
    return dist


def johnson(adj):
    n = len(adj)
    # Potentials: shortest paths from an extra vertex with 0-weight edges to all.
    h = [0] * n
    for _ in range(n):
        changed = False
        for u in range(n):
            for v, w in adj[u]:
                if h[u] + w < h[v]:
                    h[v] = h[u] + w
                    changed = True
        if not changed:
            break
    else:
        if n:
            return None
    new = [[(v, w + h[u] - h[v]) for v, w in adj[u]] for u in range(n)]
    out = []
    for u in range(n):
        d = dijkstra(new, u)
        out.append([None if d[v] is None else d[v] - h[u] + h[v] for v in range(n)])
    return out
