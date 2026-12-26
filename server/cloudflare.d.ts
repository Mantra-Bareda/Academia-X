declare module 'cloudflare:workers' {
  export class DurableObject<Env = any> {
    protected ctx: any;
    protected env: Env;
    constructor(ctx: any, env: Env);
  }
}

declare module 'cloudflare:node' {
  export function httpServerHandler(server: any): (request: Request) => Promise<Response>;
}

declare interface DurableObjectNamespace<T = any> {
  idFromName(name: string): any;
  get(id: any): {
    fetch(request: Request): Promise<Response>;
  };
}
