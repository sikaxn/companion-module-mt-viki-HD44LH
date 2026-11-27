import http from 'node:http'
import type { ModuleConfig } from './config.js'
import { parseRoutes } from './protocol.js'

type MatrixResponse = Record<string, unknown>

export class MatrixClient {
	constructor(
		private readonly config: ModuleConfig,
		private readonly port = 80,
	) {}

	private async post(field: string, value: object): Promise<MatrixResponse> {
		const body = new URLSearchParams({ [field]: JSON.stringify(value) }).toString()
		const authorization = Buffer.from('admin:admin').toString('base64')
		return new Promise((resolve, reject) => {
			const request = http.request(
				{
					hostname: this.config.host.trim(),
					port: this.port,
					path: '/cgi-bin/matrixs.cgi',
					method: 'POST',
					headers: {
						Authorization: `Basic ${authorization}`,
						'Content-Type': 'application/x-www-form-urlencoded',
						'Content-Length': Buffer.byteLength(body),
					},
					timeout: 4000,
				},
				(response) => {
					const chunks: Buffer[] = []
					response.on('data', (chunk: Buffer) => chunks.push(chunk))
					response.on('end', () => {
						if (response.statusCode !== 200) {
							reject(new Error(`HTTP ${response.statusCode ?? 'unknown'}`))
							return
						}
						try {
							const data: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
							if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid JSON response')
							resolve(data as MatrixResponse)
						} catch (error) {
							reject(error instanceof Error ? error : new Error(String(error)))
						}
					})
				},
			)
			request.on('timeout', () => request.destroy(new Error('Request timed out')))
			request.on('error', reject)
			request.end(body)
		})
	}

	async readRoutes(): Promise<number[]> {
		const response = await this.post('matrixdata', { COMMAND: 'GETSWS' })
		return parseRoutes(response.SWS)
	}

	async readFields(fields: string[]): Promise<Record<string, string>> {
		const response = await this.post('RdMutilNVRAM', Object.fromEntries(fields.map((field) => [field, ''])))
		if (response.result !== '1') throw new Error('Matrix rejected status read')
		const values: Record<string, string> = {}
		for (const field of fields) {
			if (typeof response[field] !== 'string') throw new Error(`Missing ${field} in status response`)
			values[field] = response[field]
		}
		return values
	}

	async send(command: string): Promise<void> {
		const response = await this.post('matrixdata', { COMMAND: command })
		if (response.result !== '1') throw new Error('Matrix rejected command')
	}
}
