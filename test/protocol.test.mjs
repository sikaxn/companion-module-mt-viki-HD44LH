/* eslint n/no-unpublished-import: off -- The test imports files built by the preceding test script. */
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { after, test } from 'node:test'
import { UpdateActions } from '../dist/actions.js'
import { MatrixClient } from '../dist/client.js'
import { GetConfigFields, validConfig } from '../dist/config.js'
import { UpdateFeedbacks } from '../dist/feedbacks.js'
import { UpdatePresets } from '../dist/presets.js'
import { statusVariableValues } from '../dist/variables.js'
import {
	lcdCommand,
	parseNumberList,
	routeCommand,
	routingExpressionCommands,
	sceneLoopCommand,
} from '../dist/protocol.js'

test('routing and scene loop commands validate ports and convert scene numbers', () => {
	assert.equal(routeCommand(2, [4, 1, 4]), 'SW 2 4 1')
	assert.deepEqual(parseNumberList(' 1, 4, 1 ', 4, 'Output'), [1, 4])
	assert.equal(sceneLoopCommand([1, 16], 5), 'SetSenceLoopEN 0 5 15 5')
	assert.throws(() => routeCommand(5, [1]))
	assert.throws(() => parseNumberList('1;2', 4, 'Output'))
	assert.throws(() => sceneLoopCommand([17], 5))
})

test('connection configuration asks only for the matrix address', () => {
	assert.deepEqual(
		GetConfigFields().map((field) => field.id),
		['host'],
	)
	assert.equal(validConfig({ host: '10.0.0.57' }), true)
	assert.equal(validConfig({ host: '' }), false)
})

test('status variables show the web controller meanings instead of raw numeric codes', () => {
	const variables = statusVariableValues([2, 1, 4, 0], {
		Output1Enable: '1',
		Output2Enable: '0',
		Output3Enable: '1',
		Output4Enable: '1',
		ServiceType: 'Matrix',
		ServiceNum: 'Studio A',
		DisplayMode: '2',
		SplitterMode: '22',
		SpliceMode: '5',
		Resolution: '1',
		RXRotate: '3',
		SplitterAudsrc: '0',
		Output1PE: '5',
		Output2PE: '0',
		Output3PE: '7',
		Output4PE: '5',
		Output1AudioMode: '0',
		Output2AudioMode: '1',
		Output3AudioMode: '0',
		Output4AudioMode: '0',
	})
	assert.equal(variables.output_1_input, 'Input 2')
	assert.equal(variables.output_4_input, 'No input')
	assert.equal(variables.output_1_enabled, 'Open')
	assert.equal(variables.output_2_enabled, 'Closed (blanked)')
	assert.equal(variables.lcd_line_2, 'Studio A')
	assert.equal(variables.display_mode, 'Seamless matrix')
	assert.equal(variables.splitter_mode, 'Four equal')
	assert.equal(variables.splice_mode, '2 × 2')
	assert.equal(variables.resolution, '1080p')
	assert.equal(variables.rotation, '270°')
	assert.equal(variables.splitter_audio_input, 'Input 1')
	assert.equal(variables.output_1_pe, 'PE mode 5')
	assert.equal(variables.output_2_pe, 'PE mode 0')
	assert.equal(variables.output_1_audio_mode, 'HDMI')
	assert.equal(variables.output_2_audio_mode, 'Analog')
})

test('unknown status codes are visible as unknown values', () => {
	const variables = statusVariableValues([0, 1, 2, 3], {
		Output1Enable: '9',
		DisplayMode: '9',
		SplitterAudsrc: '9',
		Output1PE: '9',
	})
	assert.equal(variables.output_1_enabled, 'Unknown output state (9)')
	assert.equal(variables.display_mode, 'Unknown display mode (9)')
	assert.equal(variables.splitter_audio_input, 'Unknown input (9)')
	assert.equal(variables.output_1_pe, 'Unknown PE mode (9)')
})

test('both route actions select their named end first and send the same route', async () => {
	let definitions
	const sent = []
	UpdateActions({
		setActionDefinitions(value) {
			definitions = value
		},
		async execute(build) {
			sent.push(build())
		},
	})
	assert.deepEqual(
		definitions.switch_output.options.map((option) => option.id),
		['input', 'output'],
	)
	assert.deepEqual(
		definitions.set_output_input.options.map((option) => option.id),
		['output', 'input'],
	)
	await definitions.switch_output.callback({ options: { input: 2, output: 3 } })
	await definitions.set_output_input.callback({ options: { output: 3, input: 2 } })
	assert.deepEqual(sent, [['SW 2 3'], ['SW 2 3']])
})

test('blank and unblank actions use the web page output state commands', async () => {
	let definitions
	const sent = []
	UpdateActions({
		setActionDefinitions(value) {
			definitions = value
		},
		async execute(build) {
			sent.push(build())
		},
	})
	await definitions.blank_output.callback({ options: { output: 4 } })
	await definitions.unblank_output.callback({ options: { output: 4 } })
	assert.deepEqual(sent, [['SetOutput 4 0'], ['SetOutput 4 1']])
})

test('all-output presets cover each input and light only for a complete route', () => {
	let sections
	let presets
	UpdatePresets({
		setPresetDefinitions(value, definitions) {
			sections = value
			presets = definitions
		},
	})
	const allGroup = sections.find((section) => section.id === 'all_outputs')
	assert.deepEqual(allGroup.definitions, ['input_1_to_all', 'input_2_to_all', 'input_3_to_all', 'input_4_to_all'])
	for (let input = 1; input <= 4; input++) {
		const preset = presets[`input_${input}_to_all`]
		assert.deepEqual(preset.steps[0].down, [{ actionId: 'switch_all', options: { input } }])
		assert.equal(preset.feedbacks[0].feedbackId, 'all_outputs_from_input')
	}
	let feedbacks
	const instance = {
		routes: [2, 2, 2, 2],
		setFeedbackDefinitions(value) {
			feedbacks = value
		},
	}
	UpdateFeedbacks(instance)
	assert.equal(feedbacks.all_outputs_from_input.callback({ options: { input: 2 } }), true)
	instance.routes = [2, 2, 1, 2]
	assert.equal(feedbacks.all_outputs_from_input.callback({ options: { input: 2 } }), false)
})

test('blanking presets cover every output and feedback distinguishes closed from open', () => {
	let sections
	let presets
	UpdatePresets({
		setPresetDefinitions(value, definitions) {
			sections = value
			presets = definitions
		},
	})
	const blankingGroup = sections.find((section) => section.id === 'blanking')
	assert.equal(blankingGroup.definitions.length, 8)
	for (let output = 1; output <= 4; output++) {
		assert.deepEqual(presets[`blank_output_${output}`].steps[0].down, [
			{ actionId: 'blank_output', options: { output } },
		])
		assert.deepEqual(presets[`unblank_output_${output}`].steps[0].down, [
			{ actionId: 'unblank_output', options: { output } },
		])
	}
	let feedbacks
	const instance = {
		outputEnabled: [false, true, true, true],
		setFeedbackDefinitions(value) {
			feedbacks = value
		},
	}
	UpdateFeedbacks(instance)
	assert.equal(feedbacks.output_blanked.callback({ options: { output: 1 } }), true)
	assert.equal(feedbacks.output_enabled.callback({ options: { output: 1 } }), false)
	assert.equal(feedbacks.output_blanked.callback({ options: { output: 2 } }), false)
	instance.outputEnabled = null
	assert.equal(feedbacks.output_blanked.callback({ options: { output: 1 } }), false)
})

test('bulk routing validates every clause before producing sequential commands', () => {
	assert.deepEqual(routingExpressionCommands('1>2,3,4; 2>1'), ['SW 1 2 3 4', 'SW 2 1'])
	assert.deepEqual(routingExpressionCommands('1 -> 4\n3 > 2'), ['SW 1 4', 'SW 3 2'])
	assert.throws(() => routingExpressionCommands('1>1,2; 3>2'), /assigned more than once/)
	assert.throws(() => routingExpressionCommands('1>2,2'), /repeated/)
	assert.throws(() => routingExpressionCommands('1>2; 5>1'), /Input must be/)
	assert.throws(() => routingExpressionCommands('1>2; 2>0'), /Output must be/)
	assert.throws(() => routingExpressionCommands('1>2; broken'), /Invalid routing clause/)
})

test('LCD command accepts text but rejects unsupported characters and lengths', () => {
	assert.equal(lcdCommand(1, 'A&B+C'), 'SetServiceType A&B+C')
	assert.equal(lcdCommand(2, 'Second line'), 'SetServiceNum Second line')
	assert.throws(() => lcdCommand(1, ''))
	assert.throws(() => lcdCommand(1, '12345678901234567'))
	assert.throws(() => lcdCommand(1, 'Line\nBreak'))
})

test('HTTP client authenticates, encodes command text, and reads device status', async () => {
	const received = []
	const server = createServer(async (request, response) => {
		assert.equal(request.headers.authorization, `Basic ${Buffer.from('admin:admin').toString('base64')}`)
		assert.equal(request.url, '/cgi-bin/matrixs.cgi')
		const chunks = []
		for await (const chunk of request) chunks.push(chunk)
		const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'))
		const data = JSON.parse(form.get('matrixdata') ?? form.get('RdMutilNVRAM'))
		received.push(data)
		response.setHeader('Content-Type', 'application/json')
		if (data.COMMAND === 'GETSWS') response.end(JSON.stringify({ SWS: '1 2 3 4' }))
		else if (form.has('RdMutilNVRAM')) response.end(JSON.stringify({ result: '1', ServiceType: 'A&B+C' }))
		else response.end(JSON.stringify({ result: '1' }))
	})
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
	after(() => server.close())
	const address = server.address()
	assert.ok(address && typeof address !== 'string')
	const client = new MatrixClient({ host: '127.0.0.1' }, address.port)
	assert.deepEqual(await client.readRoutes(), [1, 2, 3, 4])
	assert.deepEqual(await client.readFields(['ServiceType']), { ServiceType: 'A&B+C' })
	await client.send(lcdCommand(1, 'A&B+C'))
	assert.deepEqual(received, [{ COMMAND: 'GETSWS' }, { ServiceType: '' }, { COMMAND: 'SetServiceType A&B+C' }])
})
