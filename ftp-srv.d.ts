import { EventEmitter } from 'node:events';
import type { ReadStream, Stats, WriteStream } from 'node:fs';
import type * as tls from 'node:tls';

declare class FtpSrv extends EventEmitter {
  constructor(options?: FtpSrv.FtpServerOptions);

  readonly isTLS: boolean;

  listen(): Promise<string>;
  emitPromise(action: string, ...data: unknown[]): Promise<unknown>;
  setupGreeting(greeting?: string | string[] | null): string[];
  setupFeaturesMessage(): string;
  disconnectClient(id: string): Promise<string | void>;
  close(): Promise<void>;

  on(
    event: 'login',
    listener: (
      data: {
        connection: FtpSrv.FtpConnection;
        username: string;
        password: string;
      },
      resolve: (config: {
        fs?: FtpSrv.FileSystem;
        root?: string;
        cwd?: string;
        blacklist?: string[];
        whitelist?: string[];
      }) => void,
      reject: (error?: Error) => void
    ) => void
  ): this;

  on(
    event: 'disconnect',
    listener: (data: {
      connection: FtpSrv.FtpConnection;
      id: string;
    }) => void
  ): this;

  on(
    event: 'client-error',
    listener: (data: {
      connection: FtpSrv.FtpConnection;
      context: string;
      error: Error;
    }) => void
  ): this;
}

declare namespace FtpSrv {
  export { FtpSrv };

  export type FtpServer = FtpSrv;

  export interface FtpServerOptions {
    url?: string;
    pasv_min?: number;
    pasv_max?: number;
    pasv_url?: string;
    greeting?: string | string[];
    tls?: tls.SecureContextOptions | false;
    anonymous?: boolean;
    blacklist?: string[];
    whitelist?: string[];
    file_format?: ((stat: Stats) => string | Promise<string>) | 'ls' | 'ep';
    log?: any;
    timeout?: number;
  }

  export interface FtpConnection extends EventEmitter {
    server: FtpSrv;
    id: string;
    log: any;
    transferType: string;
    encoding: string;
    bufferSize: boolean;
    readonly ip: string;
    restByteCount: number | undefined;
    secure: boolean;

    close(code?: number, message?: string): Promise<void>;
    login(username: string, password: string): Promise<void>;
    reply(options?: number | object, ...messages: unknown[]): Promise<void>;
  }

  export class FileSystem {
    readonly connection: FtpConnection;
    readonly root: string;
    cwd: string;

    constructor(
      connection: FtpConnection,
      options?: {
        root?: string;
        cwd?: string;
      }
    );

    currentDirectory(): string;
    get(fileName: string): Promise<Stats & { name: string }>;
    list(path?: string): Promise<Array<Stats & { name: string }>>;
    chdir(path?: string): Promise<string>;
    write(
      fileName: string,
      options?: { append?: boolean; start?: number }
    ): { stream: WriteStream; clientPath: string };
    read(
      fileName: string,
      options?: { start?: number }
    ): Promise<{ stream: ReadStream; clientPath: string }>;
    delete(path: string): Promise<void>;
    mkdir(path: string): Promise<string>;
    rename(from: string, to: string): Promise<void>;
    chmod(path: string, mode: string): Promise<void>;
    getUniqueName(fileName: string): string;
  }

  export namespace ftpErrors {
    export class GeneralError extends Error {
      code: number;
      constructor(message: string, code?: number);
    }

    export class SocketError extends Error {
      code: number;
      constructor(message: string, code?: number);
    }

    export class FileSystemError extends Error {
      code: number;
      constructor(message: string, code?: number);
    }

    export class ConnectorError extends Error {
      code: number;
      constructor(message: string, code?: number);
    }
  }
}

export = FtpSrv;
