def lis(A):
    # dp[i] = longest increasing subsequence that starts at A[i]
    dp = [1] * len(A)
    for i in range(len(A) - 1, -1, -1):
        for j in range(i + 1, len(A)):
            if A[j] > A[i]:
                dp[i] = max(dp[i], 1 + dp[j])
    return max(dp, default=0)
