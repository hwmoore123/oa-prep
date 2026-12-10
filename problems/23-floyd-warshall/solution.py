def floyd_warshall(W):
    n = len(W)
    D = [row[:] for row in W]
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if D[i][k] is not None and D[k][j] is not None:
                    d = D[i][k] + D[k][j]
                    if D[i][j] is None or d < D[i][j]:
                        D[i][j] = d
    if any(D[i][i] < 0 for i in range(n)):
        return None
    return D
