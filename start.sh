#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/moneymanager"
FRONTEND_DIR="$SCRIPT_DIR/moneymanagerwebapp 2"

MAVEN=/Users/mac/.m2/wrapper/dists/apache-maven-3.9.9-bin/4nf9hui3q3djbarqar9g711ggc/apache-maven-3.9.9/bin/mvn
export JAVA_HOME=$(/usr/libexec/java_home -v 24)

BACKEND_LOG="$SCRIPT_DIR/backend.log"
FRONTEND_LOG="$SCRIPT_DIR/frontend.log"

cleanup() {
    echo ""
    echo "Stopping servers..."
    kill "$BACKEND_PID" "$FRONTEND_PID" "$TAIL_B_PID" "$TAIL_F_PID" 2>/dev/null
    wait "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
    echo "Done."
    exit 0
}
trap cleanup INT TERM

# Clear old logs so tail starts fresh
> "$BACKEND_LOG"
> "$FRONTEND_LOG"

echo "Starting backend..."
cd "$BACKEND_DIR"
"$MAVEN" spring-boot:run > "$BACKEND_LOG" 2>&1 &
BACKEND_PID=$!

echo "Starting frontend..."
cd "$FRONTEND_DIR"
npm run dev > "$FRONTEND_LOG" 2>&1 &
FRONTEND_PID=$!

echo ""
echo "  Backend PID : $BACKEND_PID  (log: backend.log)"
echo "  Frontend PID: $FRONTEND_PID  (log: frontend.log)"
echo ""
echo "  Backend  → http://localhost:8080"
echo "  Frontend → http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both servers."
echo ""

# Two separate tails with colour-coded prefixes — no interleaving garble
tail -f "$BACKEND_LOG"  | sed $'s/^/\033[34m[backend] \033[0m/'  &
TAIL_B_PID=$!
tail -f "$FRONTEND_LOG" | sed $'s/^/\033[32m[frontend]\033[0m /' &
TAIL_F_PID=$!

wait "$BACKEND_PID" "$FRONTEND_PID"
kill "$TAIL_B_PID" "$TAIL_F_PID" 2>/dev/null
