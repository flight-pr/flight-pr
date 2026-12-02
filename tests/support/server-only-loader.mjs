import { registerHooks } from 'node:module';
// Next supplies this marker at bundle time; unit tests exercise the server services directly.
registerHooks({ resolve(specifier, context, next) { return specifier === 'server-only' ? { url: 'data:text/javascript,export{}', shortCircuit: true } : next(specifier, context); } });
