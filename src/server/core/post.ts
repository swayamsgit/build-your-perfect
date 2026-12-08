import { reddit, context } from '@devvit/web/server';

export const createPost = async () => {
  const sub = context.subredditName;
  return await reddit.submitCustomPost({
    subredditName: sub,
    title: 'Build Your Perfect: today’s $20 draft. 5 items, one rival, no refunds.',
    textFallback: { text: 'Build Your Perfect: a daily $20 auction draft. Open in the Reddit app or desktop to play.' },
  });
};
