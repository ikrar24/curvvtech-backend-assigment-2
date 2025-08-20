# Architecture Diagram (Text Sketch)

[Client] --HTTP--> [Express API] --(Mongoose)--> [MongoDB]
                         |--(ioredis)--> [Redis Cache]
                         |--(Socket.IO)--> [WebSocket Clients]
                         |--(SSE)--> [EventStream]
                         |--(Files)--> /public/exports
