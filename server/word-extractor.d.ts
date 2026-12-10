declare module 'word-extractor' {
  interface ExtractedDoc {
    getBody(): string;
    getHeaders(): string;
    getFooters(): string;
  }

  export default class WordExtractor {
    extract(input: string | Buffer): Promise<ExtractedDoc>;
  }
}
