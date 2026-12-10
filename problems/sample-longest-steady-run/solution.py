def longest_steady_run(readings, k):
    best = run = 0
    for i, x in enumerate(readings):
        run = run + 1 if i and abs(x - readings[i - 1]) <= k else 1
        best = max(best, run)
    return best
