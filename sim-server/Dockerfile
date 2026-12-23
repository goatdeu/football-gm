# Football GM Online — sim server: plays due sims of online leagues without a browser
FROM node:22-alpine
WORKDIR /srv
COPY sim-server/worker.js public/index.html ./
USER node
# healthy as long as the loop has shown a sign of life in the last 3 minutes
HEALTHCHECK --interval=60s --timeout=5s --start-period=20s CMD test -n "$(find /tmp/fgm-sim-alive -mmin -3 2>/dev/null)"
CMD ["node", "worker.js"]
