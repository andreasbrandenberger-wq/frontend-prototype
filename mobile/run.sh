#!/bin/bash
# Starts the dev server with a public tunnel (used in the Expo test sandbox)
cd "$(dirname "$0")"
CI=1 npx expo start --tunnel ngrok > start.log 2>&1
