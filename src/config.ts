import type { SomeCompanionConfigField } from '@companion-module/base'

export type ModuleConfig = {
	host: string
}

export function GetConfigFields(): SomeCompanionConfigField[] {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Matrix IP address or hostname',
			width: 8,
			default: '',
		},
	]
}

export function validConfig(config: ModuleConfig): boolean {
	return /^[a-z\d.-]+$/i.test(config.host.trim())
}
