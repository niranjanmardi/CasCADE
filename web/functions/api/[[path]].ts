import { handleApiRequest, type WorkerEnv } from '../../backend/src/index.ts';

export const onRequest: PagesFunction<WorkerEnv> = async (context) => {
  return handleApiRequest(context.request, context.env);
};
