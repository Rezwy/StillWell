import type { ICircuitArtifacts } from "@0xbow/privacy-pools-v2-sdk";

/**
 * Browser-compatible circuit artifact loader serving files from `/circuits`
 * (or any base URL matching the monorepo build layout):
 *   {baseUrl}/{circuitName}/{circuitName}_js/{circuitName}.wasm
 *   {baseUrl}/{circuitName}/groth16_pkey.zkey
 *   {baseUrl}/{circuitName}/groth16_vkey.json
 */
export class FetchCircuitArtifacts implements ICircuitArtifacts {
  private readonly baseUrl: string;

  constructor(baseUrl = "/circuits") {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async getWasm(circuitName: string): Promise<Uint8Array> {
    return this.fetchBinary(
      `${this.baseUrl}/${circuitName}/${circuitName}_js/${circuitName}.wasm`,
    );
  }

  async getProvingKey(circuitName: string): Promise<Uint8Array> {
    return this.fetchBinary(`${this.baseUrl}/${circuitName}/groth16_pkey.zkey`);
  }

  async getVerificationKey(circuitName: string): Promise<Uint8Array> {
    const url = `${this.baseUrl}/${circuitName}/groth16_vkey.json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status}`);
    }
    const text = await response.text();
    return new TextEncoder().encode(text);
  }

  private async fetchBinary(url: string): Promise<Uint8Array> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status}`);
    }
    const buffer = await response.arrayBuffer();
    return new Uint8Array(buffer);
  }
}
