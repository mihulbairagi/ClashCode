#!/bin/bash
set -e
if [ "$(docker ps -q -f name=mongodb)" = "" ]; then
  if [ "$(docker ps -aq -f name=mongodb)" != "" ]; then
    docker start mongodb
  else
    docker run -d -p 27017:27017 --name mongodb mongo
  fi
fi
cd server
npm install
npm run dev
