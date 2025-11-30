import { Provider } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';

export const PUB_SUB = 'PUB_SUB';

const pubSub = new PubSub();

(pubSub as any).asyncIterator = function (triggers: string | string[]) {
  const triggerArray = Array.isArray(triggers) ? triggers : [triggers];
  return {
    async *[Symbol.asyncIterator]() {
      const subscriptionIds: number[] = [];
      const eventQueue: any[] = [];
      let resolveNext: ((value: any) => void) | null = null;
      let isDone = false;

      triggerArray.forEach((trigger) => {
        const subId = (pubSub.subscribe as any)(trigger, (payload: any) => {
          if (isDone) return;

          if (resolveNext) {
            const resolver = resolveNext;
            resolveNext = null;
            resolver(payload);
          } else {
            eventQueue.push(payload);
          }
        }) as number;
        subscriptionIds.push(subId);
      });

      try {
        while (!isDone) {
          if (eventQueue.length > 0) {
            yield eventQueue.shift();
          } else {
            yield await new Promise((resolve) => {
              resolveNext = resolve;
            });
          }
        }
      } finally {
        isDone = true;
        subscriptionIds.forEach((id) => {
          try {
            pubSub.unsubscribe(id);
          } catch (e) {
            console.error(e);
          }
        });
      }
    },
  };
};

export const pubSubProvider: Provider = {
  provide: PUB_SUB,
  useValue: pubSub,
};
