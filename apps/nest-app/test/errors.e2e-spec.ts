import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';

describe('Bad requests are not server errors (e2e)', () => {
  let app: INestApplication<App>;
  const operator = { Authorization: `Bearer ${process.env.API_KEY}` };
  const ingest = { Authorization: `Bearer ${process.env.INGEST_KEY}` };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const post = async (url: string, body: object) => {
    const res = await request(app.getHttpServer())
      .post(url)
      .set(operator)
      .send(body)
      .expect(201);
    return (res.body as { id: string }).id;
  };

  it('answers 400 when the ingest body is not a list of objects', async () => {
    for (const body of [{ message: 'x' }, [null], [[1]]]) {
      await request(app.getHttpServer())
        .post('/log-analysis/ingest/any')
        .set(ingest)
        .send(body)
        .expect(400);
    }
  });

  it('answers 409 when deleting a server or log source a job uses', async () => {
    const remoteServerId = await post('/remote-servers', {
      name: 's',
      config: {},
    });
    const logSourceId = await post('/log-sources', {
      name: 'l',
      type: 'zabbix',
      config: {},
    });
    await post('/log-analysis-jobs', {
      name: 'j',
      type: 'one_time',
      remoteServerId,
      logSourceId,
    });

    for (const url of [
      `/remote-servers/${remoteServerId}`,
      `/log-sources/${logSourceId}`,
    ]) {
      await request(app.getHttpServer()).delete(url).set(operator).expect(409);
    }
  });

  it('accepts a log whose message is not text', async () => {
    const remoteServerId = await post('/remote-servers', {
      name: 's2',
      config: {},
    });
    const jobId = await post('/log-analysis-jobs', {
      name: 'j2',
      type: 'one_time',
      remoteServerId,
    });

    await request(app.getHttpServer())
      .post(`/log-analysis/ingest/${jobId}`)
      .set(ingest)
      .send([{ message: { a: 1 } }])
      .expect(200);
  });
});
