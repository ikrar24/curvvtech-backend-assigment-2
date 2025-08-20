let counts = { requests: 0 };
let times = [];
export const metrics = {
  middleware: (req, res, next) => {
    counts.requests++;
    const start = Date.now();
    res.on('finish', ()=> times.push(Date.now()-start));
    next();
  },
  snapshot: () => ({
    requests: counts.requests,
    avgResponseMs: times.length ? Math.round(times.reduce((a,b)=>a+b,0)/times.length) : 0
  })
};
