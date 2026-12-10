from collections import Counter

totals = Counter()
for _ in range(int(input())):
    city, k = input().split()
    totals[city] += int(k)
for city, k in sorted(totals.items(), key=lambda t: (-t[1], t[0])):
    print(city, k)
