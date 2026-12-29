/// <reference types="vite/client" />

declare module 'virtual:shadix-source' {
  export interface ShadixSourceFile {
    path: string;
    content: string;
    category: string;
    bytes: number;
  }
  export const shadixFiles: ShadixSourceFile[];
}
