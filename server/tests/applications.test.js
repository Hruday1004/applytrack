const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Application = require('../src/models/Application');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});
beforeEach(() => Application.deleteMany({}));

const valid = { company: 'Acme', role: 'Intern' };

describe('POST /api/applications', () => {
  it('creates an application with defaults', async () => {
    const res = await request(app).post('/api/applications').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Applied');
    expect(await Application.countDocuments()).toBe(1);
  });
  it('rejects missing required fields', async () => {
    const res = await request(app).post('/api/applications').send({ company: 'Acme' });
    expect(res.status).toBe(400);
    expect(res.body.details.role).toBeDefined();
  });
  it('rejects invalid status and bad URL', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, status: 'Nope', jobUrl: 'ftp//x' });
    expect(res.status).toBe(400);
    expect(res.body.details.status).toBeDefined();
    expect(res.body.details.jobUrl).toBeDefined();
  });
  it('rejects malformed JSON', async () => {
    const res = await request(app).post('/api/applications').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/applications', () => {
  beforeEach(() => Application.create([{ ...valid, status: 'Offer' }, { company: 'Beta', role: 'Dev', status: 'Rejected' }]));
  it('lists all', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.body).toHaveLength(2);
  });
  it('filters by status and search', async () => {
    expect((await request(app).get('/api/applications?status=Offer')).body).toHaveLength(1);
    expect((await request(app).get('/api/applications?q=beta')).body).toHaveLength(1);
    expect((await request(app).get('/api/applications?status=Bad')).status).toBe(400);
  });
  it('treats search text literally (no regex injection)', async () => {
    const res = await request(app).get('/api/applications?q=.*');
    expect(res.body).toHaveLength(0);
  });
});

describe('single application', () => {
  it('gets, updates and deletes', async () => {
    const { body: created } = await request(app).post('/api/applications').send(valid);
    expect((await request(app).get(`/api/applications/${created._id}`)).status).toBe(200);
    const upd = await request(app).put(`/api/applications/${created._id}`).send({ status: 'Interview' });
    expect(upd.body.status).toBe('Interview');
    expect((await request(app).put(`/api/applications/${created._id}`).send({ status: 'X' })).status).toBe(400);
    expect((await request(app).delete(`/api/applications/${created._id}`)).status).toBe(204);
    expect((await request(app).get(`/api/applications/${created._id}`)).status).toBe(404);
  });
  it('returns 400 for invalid id and 404 for unknown id', async () => {
    expect((await request(app).get('/api/applications/123')).status).toBe(400);
    expect((await request(app).get(`/api/applications/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
  });
});

describe('GET /api/applications/stats', () => {
  it('counts by status including zeros', async () => {
    await Application.create([valid, { ...valid, status: 'Offer' }]);
    const res = await request(app).get('/api/applications/stats');
    expect(res.body.total).toBe(2);
    expect(res.body.byStatus).toMatchObject({ Applied: 1, Offer: 1, Interview: 0 });
  });
});

describe('unknown route', () => {
  it('returns 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
