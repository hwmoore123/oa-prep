def max_expression(nums, ops):
    n = len(nums)
    # lo[i][j], hi[i][j] = min and max value of nums[i..j]
    lo = [[None] * n for _ in range(n)]
    hi = [[None] * n for _ in range(n)]
    for i in range(n):
        lo[i][i] = hi[i][i] = nums[i]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            values = []
            for k in range(i, j):  # ops[k] is done last
                for x in (lo[i][k], hi[i][k]):
                    for y in (lo[k + 1][j], hi[k + 1][j]):
                        values.append(x + y if ops[k] == "+" else x * y)
            lo[i][j], hi[i][j] = min(values), max(values)
    return hi[0][n - 1]
