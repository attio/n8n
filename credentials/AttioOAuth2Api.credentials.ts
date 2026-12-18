import type { Icon, ICredentialType, INodeProperties } from 'n8n-workflow';

export class AttioOAuth2Api implements ICredentialType {
	name = 'attioOAuth2Api';

	extends = ['oAuth2Api'];

	displayName = 'Attio OAuth2 API';

	icon: Icon = { light: 'file:../icons/attio.svg', dark: 'file:../icons/attio.dark.svg' };

	documentationUrl = 'https://github.com/attio/n8n?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'authorizationCode',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: 'https://app.attio.com/authorize',
			required: true,
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: 'https://app.attio.com/oauth/token',
			required: true,
		},
		// Attio takes scopes from the app's settings at build.attio.com, not from the authorization request
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'hidden',
			default: '',
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: '',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'body',
		},
	];
}
