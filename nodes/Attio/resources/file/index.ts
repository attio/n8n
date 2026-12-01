import type { INodeProperties } from 'n8n-workflow';
import { objectOptions } from '../../shared/objects';
import { unwrapResponse } from '../../shared/output';
import { buildConnectFolderBody } from './requestBody';

export const fileDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['file'],
			},
		},
		options: [
			{
				name: 'Connect Folder',
				value: 'connectFolder',
				description: 'Connect a folder from a storage provider, such as Google Drive, to a record',
				action: 'Connect a folder to a record',
				routing: {
					request: {
						method: 'POST',
						url: '/files',
					},
					send: {
						preSend: [buildConnectFolderBody],
					},
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
		],
		default: 'connectFolder',
	},
	{
		displayName: 'Object Name or ID',
		name: 'object',
		type: 'options',
		typeOptions: objectOptions,
		required: true,
		default: '',
		description:
			'Object the record belongs to, such as people or companies. Choose from the list, or specify an object slug or ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['connectFolder'],
			},
		},
	},
	{
		displayName: 'Record',
		name: 'record',
		type: 'resourceLocator',
		required: true,
		default: { mode: 'list', value: '' },
		description: 'Record to connect the folder to',
		modes: [
			{
				// The editor always labels this mode "From list", and only shows the search for a mode named list
				displayName: 'From List',
				name: 'list',
				type: 'list',
				placeholder: 'Search by name, domain or email...',
				typeOptions: {
					searchListMethod: 'searchFileRecords',
					searchable: true,
				},
			},
			{
				displayName: 'By ID',
				name: 'id',
				type: 'string',
				placeholder: 'e.g. 891dcbfc-9141-415d-9b2a-2238a6cc012d',
				validation: [
					{
						type: 'regex',
						properties: {
							regex:
								'^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$',
							errorMessage: 'Not a valid record ID',
						},
					},
				],
			},
		],
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['connectFolder'],
			},
		},
	},
	{
		displayName: 'Storage Provider',
		name: 'storageProvider',
		type: 'options',
		required: true,
		default: 'google-drive',
		options: [
			{
				name: 'Box',
				value: 'box',
			},
			{
				name: 'Dropbox',
				value: 'dropbox',
			},
			{
				name: 'Google Drive',
				value: 'google-drive',
			},
			{
				name: 'Microsoft OneDrive',
				value: 'microsoft-onedrive',
			},
		],
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['connectFolder'],
			},
		},
	},
	{
		displayName: 'Folder ID',
		name: 'folderId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 1a2B3c4D5e6F7g8H9i0J',
		description:
			"ID of the folder in the storage provider. For Google Drive and Box, it's the last part of the folder's URL.",
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['connectFolder'],
			},
		},
	},
	{
		displayName: 'Drive ID',
		name: 'driveId',
		type: 'string',
		required: true,
		default: '',
		description: 'ID of the OneDrive drive that holds the folder',
		displayOptions: {
			show: {
				resource: ['file'],
				operation: ['connectFolder'],
				storageProvider: ['microsoft-onedrive'],
			},
		},
	},
];
