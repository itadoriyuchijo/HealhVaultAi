import { z } from 'zod';
import { insertMedicationSchema, insertSymptomSchema, insertLabResultSchema, insertVitalSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  medications: {
    list: {
      method: 'GET' as const,
      path: '/api/medications' as const,
      responses: {
        200: z.array(z.any()), // Using z.any() for simplicity with Drizzle inference types in frontend if needed, but strictly it should be the schema
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/medications' as const,
      input: insertMedicationSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      },
    },
    toggle: {
      method: 'PATCH' as const,
      path: '/api/medications/:id/toggle' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/medications/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  symptoms: {
    list: {
      method: 'GET' as const,
      path: '/api/symptoms' as const,
      responses: { 200: z.array(z.any()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/symptoms' as const,
      input: insertSymptomSchema,
      responses: { 201: z.any() },
    },
    analyze: {
      method: 'POST' as const,
      path: '/api/symptoms/:id/analyze' as const,
      responses: { 200: z.any() },
    }
  },
  labs: {
    list: {
      method: 'GET' as const,
      path: '/api/labs' as const,
      responses: { 200: z.array(z.any()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/labs' as const,
      input: insertLabResultSchema,
      responses: { 201: z.any() },
    },
    interpret: {
      method: 'POST' as const,
      path: '/api/labs/:id/interpret' as const,
      responses: { 200: z.any() },
    }
  },
  vitals: {
    list: {
      method: 'GET' as const,
      path: '/api/vitals' as const,
      responses: { 200: z.array(z.any()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/vitals' as const,
      input: insertVitalSchema,
      responses: { 201: z.any() },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
