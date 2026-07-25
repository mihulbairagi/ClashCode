#!/bin/bash
set -e

# Start MongoDB container if not already running
if [ "$(docker ps -q -f name=mongodb)" = "" ]; then
  if [ "$(docker ps -aq -f name=mongodb)" != "" ]; then
    docker start mongodb
  else
    docker run -d -p 27017:27017 --name mongodb mongo
  fi
  echo "Waiting for MongoDB to be ready..."
  sleep 3
fi

cd server

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created server/.env from .env.example"
fi

npm install

# Seed sample problems (safe to run every time — upserts, no duplicates)
npm run seed

npm run dev
