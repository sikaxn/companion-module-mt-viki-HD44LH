export const INPUT_COUNT = 4
export const OUTPUT_COUNT = 4
export const SCENE_COUNT = 16
export const LCD_LINE_LENGTH = 16

function integerInRange(value: number, min: number, max: number, label: string): number {
	if (!Number.isInteger(value) || value < min || value > max) {
		throw new Error(`${label} must be ${min}–${max}`)
	}
	return value
}

export function inputNumber(value: number): number {
	return integerInRange(value, 1, INPUT_COUNT, 'Input')
}

export function outputNumber(value: number): number {
	return integerInRange(value, 1, OUTPUT_COUNT, 'Output')
}

export function sceneNumber(value: number): number {
	return integerInRange(value, 1, SCENE_COUNT, 'Scene')
}

export function choiceNumber(value: number, max: number, label: string): number {
	return integerInRange(value, 0, max, label)
}

export function routeCommand(input: number, outputs: number[]): string {
	inputNumber(input)
	if (outputs.length === 0) throw new Error('Select at least one output')
	const uniqueOutputs = [...new Set(outputs.map(outputNumber))]
	return `SW ${input} ${uniqueOutputs.join(' ')}`
}

export function parseNumberList(value: string, max: number, label: string): number[] {
	if (!/^\s*\d+(\s*,\s*\d+)*\s*$/.test(value)) {
		throw new Error(`${label} must be a comma-separated list of numbers`)
	}
	return [...new Set(value.split(',').map((part) => integerInRange(Number(part.trim()), 1, max, label)))]
}

/** Parse a complete bulk routing request before any command is sent. */
export function routingExpressionCommands(value: string): string[] {
	const clauses = value
		.split(/[;\r\n]+/)
		.map((clause) => clause.trim())
		.filter(Boolean)
	if (clauses.length === 0) throw new Error('Enter at least one routing clause')
	const assignedOutputs = new Set<number>()
	return clauses.map((clause) => {
		const match = /^(\d+)\s*(?:->|>)\s*(.+)$/.exec(clause)
		if (!match) throw new Error(`Invalid routing clause: ${clause}`)
		const input = inputNumber(Number(match[1]))
		const outputs = parseNumberList(match[2], OUTPUT_COUNT, 'Output')
		if (match[2].split(',').length !== outputs.length) throw new Error('An output is repeated in a routing clause')
		for (const output of outputs) {
			if (assignedOutputs.has(output)) throw new Error(`Output ${output} is assigned more than once`)
			assignedOutputs.add(output)
		}
		return routeCommand(input, outputs)
	})
}

export function sceneLoopCommand(scenes: number[], interval: number): string {
	integerInRange(interval, 1, 9999, 'Scene interval')
	if (scenes.length === 0) throw new Error('Select at least one scene')
	return `SetSenceLoopEN ${[...new Set(scenes.map(sceneNumber))].map((scene) => `${scene - 1} ${interval}`).join(' ')}`
}

export function lcdCommand(line: 1 | 2, value: string): string {
	if (!/^[\x20-\x7e]+$/.test(value) || value.length > LCD_LINE_LENGTH) {
		throw new Error(`LCD text must contain 1–${LCD_LINE_LENGTH} printable ASCII characters`)
	}
	return `${line === 1 ? 'SetServiceType' : 'SetServiceNum'} ${value}`
}

export function parseRoutes(value: unknown): number[] {
	if (typeof value !== 'string') throw new Error('Missing switch status')
	const routes = value.trim().split(/\s+/).map(Number)
	if (
		routes.length !== OUTPUT_COUNT ||
		routes.some((input) => !Number.isInteger(input) || input < 0 || input > INPUT_COUNT)
	) {
		throw new Error('Invalid switch status')
	}
	return routes
}
