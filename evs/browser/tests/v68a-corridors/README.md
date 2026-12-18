# v68a corridor stress-test reproduction

Run against the exact released v68a browser bundle (SHA recorded in the run report). Requires Node.js. These tests generate disposable saves, never publish or alter a player's save. Run in an isolated environment with `/tmp/evs68` reserved for the extracted ZIP and no other process using the filenames below. The scripts intentionally use /tmp for generated output. Copy the .cjs files to /tmp; then execute in the order below:

```sh
node /tmp/open68.cjs
node /tmp/audit68.cjs
node /tmp/corridor68.cjs
node /tmp/stress68.cjs both
node /tmp/west68.cjs
# For precise reproduction of the western concentration test: use the pre-month snapshot at turn 9, not post-month turn 10.
cp /tmp/west68-save.json /tmp/west68-concentration-start.json
node /tmp/westcon68.cjs
node /tmp/mordor68.cjs
node /tmp/north68.cjs
node /tmp/check_hold68.cjs
```

The opening constructor and all movement, stock, split, construction and month-end orders use the published runtime. The broad diplomatic fixtures inject hypothetical permissions into both opening genesis and its matching current snapshot; this is not a recorded diplomatic negotiation. Original political relationships and other scenario data remain unchanged; the targeted western test instead applies the two explicit grant orders. The separate builder reachability audit searches the legal 12-hex site graph without moving builders or reserving edge throughput; it is an optimistic existence screen, not a claim of funded, sustainable capacity. Simulation outputs have runtime-dependent durations. Full coalition initial passes can be very slow. Stop on ration hold instead of treating a partial advance as a successful test.

Run report records the actual iteration counts, food deliveries, and failures.
