import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  const expectedToken = process.env.AUTOMATION_SECRET;

  if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { runAllTasks } = await import('../src/automation/scheduler');

    await runAllTasks();

    return res.status(200).json({
      success: true,
      message: 'Automation tasks completed successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error running automation:', error);
    return res.status(500).json({
      error: 'Failed to run automation',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
