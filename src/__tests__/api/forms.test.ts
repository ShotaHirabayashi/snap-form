import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { NextRequest } from 'next/server';

let testDb: Database.Database;

vi.mock('@/lib/db', () => ({
  getDb: () => testDb,
  generatePublicId: () => 'newform1',
  generateEditToken: () => 'new-edit-token',
}));

vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: () => ({ allowed: true, remaining: 9 }),
}));

import { POST as createForm } from '@/app/api/forms/route';
import {
  GET as getForm,
  PUT as updateForm,
  DELETE as deleteForm,
} from '@/app/api/forms/[formId]/route';
import { PATCH as patchStatus } from '@/app/api/forms/[formId]/status/route';
import {
  POST as submitResponse,
  GET as getResponses,
} from '@/app/api/forms/[formId]/responses/route';
import { GET as getCsv } from '@/app/api/forms/[formId]/responses/csv/route';
import { DELETE as deleteResponse } from '@/app/api/forms/[formId]/responses/[responseId]/route';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS forms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    public_id TEXT UNIQUE NOT NULL,
    edit_token TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    questions TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'closed')),
    is_deleted INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    form_id INTEGER NOT NULL,
    answers TEXT NOT NULL,
    ip_address TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (form_id) REFERENCES forms(id)
  );
`;

const TEST_QUESTIONS = [
  { id: '1', type: 'text', label: 'Name', required: true },
  { id: '2', type: 'radio', label: 'Choice', required: false, options: ['A', 'B'] },
];

function seedForm() {
  testDb
    .prepare(
      `INSERT INTO forms (public_id, edit_token, title, description, questions) VALUES (?, ?, ?, ?, ?)`
    )
    .run('testform', 'secret-token', 'Test Form', 'Description', JSON.stringify(TEST_QUESTIONS));
}

function seedResponse() {
  const form = testDb.prepare('SELECT id FROM forms WHERE public_id = ?').get('testform') as {
    id: number;
  };
  testDb
    .prepare(`INSERT INTO responses (form_id, answers, ip_address) VALUES (?, ?, ?)`)
    .run(form.id, JSON.stringify({ '1': 'John', '2': 'A' }), '127.0.0.1');
}

beforeEach(() => {
  testDb = new Database(':memory:');
  testDb.pragma('foreign_keys = ON');
  testDb.exec(SCHEMA);
});

afterEach(() => {
  testDb.close();
});

describe('POST /api/forms', () => {
  it('returns 201 with valid data', async () => {
    const req = new NextRequest('http://localhost/api/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'New Form',
        description: 'A new form',
        questions: TEST_QUESTIONS,
      }),
    });
    const res = await createForm(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.publicId).toBe('newform1');
    expect(data.editToken).toBe('new-edit-token');
  });

  it('returns 400 without title', async () => {
    const req = new NextRequest('http://localhost/api/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '', questions: TEST_QUESTIONS }),
    });
    const res = await createForm(req);
    expect(res.status).toBe(400);
  });
});

describe('GET /api/forms/[formId]', () => {
  it('returns 200 for existing form', async () => {
    seedForm();
    const req = new NextRequest('http://localhost/api/forms/testform');
    const res = await getForm(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.title).toBe('Test Form');
    expect(data.questions).toHaveLength(2);
  });

  it('returns 404 for non-existent form', async () => {
    const req = new NextRequest('http://localhost/api/forms/nonexistent');
    const res = await getForm(req, { params: Promise.resolve({ formId: 'nonexistent' }) });
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/forms/[formId]', () => {
  it('returns 200 with valid auth', async () => {
    seedForm();
    const req = new NextRequest('http://localhost/api/forms/testform', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer secret-token',
      },
      body: JSON.stringify({
        title: 'Updated Form',
        description: 'Updated',
        questions: TEST_QUESTIONS,
      }),
    });
    const res = await updateForm(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(200);
  });

  it('returns 401 without auth', async () => {
    seedForm();
    const req = new NextRequest('http://localhost/api/forms/testform', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Updated',
        description: '',
        questions: TEST_QUESTIONS,
      }),
    });
    const res = await updateForm(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/forms/[formId]', () => {
  it('returns 200 with valid auth', async () => {
    seedForm();
    const req = new NextRequest('http://localhost/api/forms/testform', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer secret-token' },
    });
    const res = await deleteForm(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(200);
  });
});

describe('PATCH /api/forms/[formId]/status', () => {
  it('returns 200 with valid status change', async () => {
    seedForm();
    const req = new NextRequest('http://localhost/api/forms/testform/status', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer secret-token',
      },
      body: JSON.stringify({ status: 'closed' }),
    });
    const res = await patchStatus(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('closed');
  });
});

describe('POST /api/forms/[formId]/responses', () => {
  it('returns 201 with valid response', async () => {
    seedForm();
    const req = new NextRequest('http://localhost/api/forms/testform/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.1',
      },
      body: JSON.stringify({ answers: { '1': 'Alice', '2': 'A' } }),
    });
    const res = await submitResponse(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(201);
  });
});

describe('GET /api/forms/[formId]/responses', () => {
  it('returns 200 with auth', async () => {
    seedForm();
    seedResponse();
    const req = new NextRequest('http://localhost/api/forms/testform/responses?page=1&limit=20', {
      headers: { Authorization: 'Bearer secret-token' },
    });
    const res = await getResponses(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.responses).toHaveLength(1);
    expect(data.total).toBe(1);
  });
});

describe('GET /api/forms/[formId]/responses/csv', () => {
  it('returns 200 with CSV content', async () => {
    seedForm();
    seedResponse();
    const req = new NextRequest('http://localhost/api/forms/testform/responses/csv', {
      headers: { Authorization: 'Bearer secret-token' },
    });
    const res = await getCsv(req, { params: Promise.resolve({ formId: 'testform' }) });
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/csv');
    const text = await res.text();
    expect(text).toContain('回答ID');
    expect(text).toContain('Name');
  });
});

describe('DELETE /api/forms/[formId]/responses/[responseId]', () => {
  it('returns 200 with valid auth', async () => {
    seedForm();
    seedResponse();
    const response = testDb
      .prepare('SELECT id FROM responses LIMIT 1')
      .get() as { id: number };
    const req = new NextRequest(
      `http://localhost/api/forms/testform/responses/${response.id}`,
      {
        method: 'DELETE',
        headers: { Authorization: 'Bearer secret-token' },
      }
    );
    const res = await deleteResponse(req, {
      params: Promise.resolve({ formId: 'testform', responseId: String(response.id) }),
    });
    expect(res.status).toBe(200);
  });
});
