def subset_sum(A, T):
    # can[t] = some subset of the items so far sums to t
    can = [True] + [False] * T
    for x in A:
        for t in range(T, x - 1, -1):
            can[t] = can[t] or can[t - x]
    return can[T]
