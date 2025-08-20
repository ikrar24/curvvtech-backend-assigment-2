import request from 'supertest';
import { createApp } from '../../src/app.js';
describe('health', ()=>{
  const app = createApp();
  it('should 404 unknown', async ()=>{
    await request(app).get('/nope').expect(404);
  });
});
