import { registerPluginConfig } from '@dsh-plugin/dsh-config-api/host';
import type { BuddyConfig } from './config.js';
import { template } from './config-template.js';

export const name = '@dsh-plugin/dsh-thought-buddy';
export const inject: readonly string[] = [];

interface HostContext {
  baseUrl?: string;
  get(key: string): unknown;
  effect(fn: () => (() => void) | void, name?: string): unknown;
  inject?(deps: readonly string[], callback: (ctx: HostContext) => void): void;
}

export async function apply(ctx: HostContext) {
  const injectFn = ctx.inject;
  const configCtx: Parameters<typeof registerPluginConfig>[0] = {
    ...(ctx.baseUrl === undefined ? {} : { baseUrl: ctx.baseUrl }),
    get: key => ctx.get(key),
    ...(typeof injectFn === 'function'
      ? {
          inject: (names, cb) => injectFn.call(ctx, names, scope => cb({
            ...(scope.baseUrl === undefined ? {} : { baseUrl: scope.baseUrl }),
            get: key => scope.get(key),
            effect: fn => scope.effect(() => fn() ?? (() => {})),
          })),
        }
      : {}),
    effect: fn => ctx.effect(() => fn() ?? (() => {})),
  };
  await registerPluginConfig<BuddyConfig>(configCtx, template, { moduleUrl: import.meta.url });
}
