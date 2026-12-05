export declare const VERSION: string;
export declare const BASE_URL: string;
export declare class TrendsError extends Error { status: number; code: string; body: any; requestId: string; }
export declare class PaymentRequired extends TrendsError { requirements: any; }
type P = Record<string, string | number | undefined>;
export declare class TrendsClient {
  constructor(o?: { apiKey?: string; baseUrl?: string; lang?: string; timeoutMs?: number; fetch?: typeof fetch });
  last: { quotaRemaining: number | null; requestId: string; paymentResponse: any };
  trends(params?: P): Promise<any>;
  topicHistory(id: string, params?: P): Promise<any>;
  related(id: string, params?: P): Promise<any>;
  search(q: string): Promise<any>;
  categories(): Promise<any>;
  classify(input: string | object | object[]): Promise<any>;
  overview(params?: P): Promise<any>;
  charts(chart?: 'music' | 'drama-tv' | 'drama-film' | 'ai-drama', params?: P): Promise<any>;
  me(): Promise<any>;
  pricing(): Promise<any>;
  status(): Promise<any>;
  newTrialKey(): Promise<any>;
}
export default TrendsClient;
