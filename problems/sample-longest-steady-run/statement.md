A sensor records a list of integer `readings`. A run of consecutive readings is *steady* if every two neighbors differ by at most `k`.

Return the length of the longest steady run. If there are no readings, return 0.

### Example

`readings = [4, 5, 7, 3, 4, 4, 5]`, `k = 1` gives **4**, from the run `3, 4, 4, 5`.

### Constraints

- `0 <= len(readings) <= 100000`
- `0 <= k <= 1000000`
