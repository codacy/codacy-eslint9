#!/bin/sh

read -r HEAP_MB SEMI_MB <<HEAP
$(node /app/compute-heap.mjs)
HEAP

export TS_NODE_PROJECT=/app/workspaces/codacy/tsconfig.json
exec node /app/run-engine.mjs --max-old-space-size="${HEAP_MB}" --max-semi-space-size="${SEMI_MB}" --gc_interval=100 --v8-pool-size=0 --use-largepages=silent --require=/app/memory-watchdog.cjs --import=/app/register.js /app/workspaces/codacy/src/index.ts
