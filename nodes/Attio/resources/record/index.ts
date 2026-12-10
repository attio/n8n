import type { INodeProperties, ResourceMapperTypeOptions } from 'n8n-workflow';
import { objectOptions } from '../../shared/objects';
import { deletedResponse, unwrapResponse } from '../../shared/output';
import { offsetPagination, returnAllFields } from '../../shared/pagination';
import { buildQueryBody } from '../../shared/query';
import { queryProperties } from '../../shared/queryProperties';
import { buildRecordUpsertRequest, buildRecordValuesBody } from './attributes';
import { buildRecordSearchBody } from './search';

const recordsUrl = '=/objects/{{ encodeURIComponent($parameter.object) }}/records';

const queryPagination = offsetPagination(500, 'body');

const recordUrl =
	'=/objects/{{ encodeURIComponent($parameter.object) }}/records/{{ encodeURIComponent($parameter.recordId) }}';

// The operations that return a page of results at a time
const paginatedOperations = ['getAll', 'getAttributeValues', 'getListEntries'];

// Create or update needs its own mapper, as only the upsert mode asks for an attribute to match on
function attributesMapper(mode: 'add' | 'upsert', operations: string[]): INodeProperties {
	const resourceMapper: ResourceMapperTypeOptions = {
		resourceMapperMethod: 'getRecordAttributes',
		mode,
		fieldWords: {
			singular: 'attribute',
			plural: 'attributes',
		},
		addAllFields: false,
		supportAutoMap: true,
		noFieldsError: 'This object has no writable attributes',
	};

	if (mode === 'upsert') {
		// Attio matches on a single attribute
		resourceMapper.multiKeyMatch = false;
		resourceMapper.matchingFieldsLabels = {
			title: 'Attribute to Match On',
			description:
				'A unique attribute, such as an email address or domain. A record with the same value is updated, otherwise a new record is created.',
			// The editor can't add a hint to a single attribute, so this covers the
			// multi-value ones that are usually matched on
			hint: 'Email addresses, domains and other multi-value attributes take an array, like ["jane@acme.com"]',
		};
	}

	return {
		displayName: 'Attributes',
		name: 'values',
		type: 'resourceMapper',
		noDataExpression: true,
		required: true,
		default: {
			mappingMode: 'defineBelow',
			value: null,
		},
		description:
			'Values to set, keyed by attribute. Multi-value attributes take an array. Record references take a domain (companies), email address (people) or an object like { "target_object": "deals", "target_record_id": "..." }.',
		typeOptions: {
			// Which attributes are required depends on the operation
			loadOptionsDependsOn: ['object', 'operation'],
			resourceMapper,
		},
		displayOptions: {
			show: {
				resource: ['record'],
				operation: operations,
			},
			// Otherwise the mapper reports the object as having no writable attributes
			hide: {
				object: [''],
			},
		},
	};
}

export const recordDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['record'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a record',
				action: 'Create a record',
				routing: {
					request: {
						method: 'POST',
						url: recordsUrl,
					},
					send: {
						preSend: [buildRecordValuesBody],
					},
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
			{
				name: 'Create or Update',
				value: 'upsert',
				description: 'Create a new record, or update the current one if it already exists (upsert)',
				action: 'Create or update a record',
				routing: {
					request: {
						method: 'PUT',
						url: recordsUrl,
					},
					send: {
						preSend: [buildRecordUpsertRequest],
					},
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a record',
				action: 'Delete a record',
				routing: {
					request: {
						method: 'DELETE',
						url: recordUrl,
					},
					output: {
						postReceive: [deletedResponse],
					},
				},
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a record',
				action: 'Get a record',
				routing: {
					request: {
						method: 'GET',
						url: recordUrl,
					},
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
			{
				name: 'Get Attribute Values',
				value: 'getAttributeValues',
				description: 'Get the values of one attribute on a record, optionally with its past values',
				action: 'Get attribute values of a record',
				routing: {
					request: {
						method: 'GET',
						url: `${recordUrl}/attributes/{{ encodeURIComponent($parameter.attribute) }}/values`,
					},
					// Attio doesn't document a maximum page size for this endpoint
					...offsetPagination(100),
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
			{
				name: 'Get List Entries',
				value: 'getListEntries',
				description: 'Get the list entries for a record, which show the lists it is in',
				action: 'Get list entries of a record',
				routing: {
					request: {
						method: 'GET',
						url: `${recordUrl}/entries`,
					},
					...offsetPagination(1000),
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many records',
				action: 'Get many records',
				routing: {
					request: {
						method: 'POST',
						url: `${recordsUrl}/query`,
					},
					send: {
						...queryPagination.send,
						preSend: [buildQueryBody],
					},
					operations: queryPagination.operations,
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
			{
				name: 'Search',
				value: 'search',
				description:
					'Search for records across one or more objects. Returns a summary of each match, so use Get for the full record.',
				action: 'Search records',
				routing: {
					request: {
						method: 'POST',
						url: '/objects/records/search',
					},
					send: {
						preSend: [buildRecordSearchBody],
					},
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update a record',
				action: 'Update a record',
				// No method here, as the "Multi-Select Write Mode" option sets PATCH or PUT
				routing: {
					request: {
						url: recordUrl,
					},
					send: {
						preSend: [buildRecordValuesBody],
					},
					output: {
						postReceive: [unwrapResponse],
					},
				},
			},
		],
		default: 'create',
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
				resource: ['record'],
			},
			// Search takes several objects
			hide: {
				operation: ['search'],
			},
		},
	},
	{
		displayName: 'Record ID',
		name: 'recordId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 891dcbfc-9141-415d-9b2a-2238a6cc012d',
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['delete', 'get', 'getAttributeValues', 'getListEntries', 'update'],
			},
		},
	},
	{
		displayName: 'Attribute Name or ID',
		name: 'attribute',
		type: 'options',
		typeOptions: {
			loadOptionsMethod: 'getQueryAttributes',
			loadOptionsDependsOn: ['object'],
		},
		required: true,
		default: '',
		description:
			'Attribute to get the values of, by slug or ID. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['getAttributeValues'],
			},
		},
	},
	{
		displayName: 'Show Historic',
		name: 'showHistoric',
		type: 'boolean',
		default: false,
		description:
			"Whether to also return the attribute's past values, from oldest to newest. Attio doesn't keep these for enriched or communication intelligence attributes, and returns an error for them.",
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['getAttributeValues'],
			},
		},
		routing: {
			send: {
				type: 'query',
				property: 'show_historic',
			},
		},
	},
	{
		displayName: 'Multi-Select Write Mode',
		name: 'multiselectMode',
		type: 'options',
		noDataExpression: true,
		default: 'append',
		description:
			"Whether values for multi-select attributes, such as email addresses or tags, are added to the record's existing values or replace them. Single-value attributes, such as job title, are always replaced.",
		options: [
			{
				name: 'Append',
				value: 'append',
				description: "Add the values to the record's existing ones",
				routing: {
					request: {
						method: 'PATCH',
					},
				},
			},
			{
				name: 'Overwrite',
				value: 'overwrite',
				description: "Replace the record's existing values",
				routing: {
					request: {
						method: 'PUT',
					},
				},
			},
		],
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['update'],
			},
		},
	},
	attributesMapper('add', ['create', 'update']),
	attributesMapper('upsert', ['upsert']),
	...returnAllFields('record', paginatedOperations),
	...queryProperties('record'),
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. Basepoint',
		description:
			'Text to search for. Matches names, domains, email addresses, phone numbers and social handles on people and companies, and the label of records on other objects. Recent changes can take a moment to show up, so use Get Many when results must be up to date.',
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['search'],
			},
		},
	},
	{
		displayName: 'Object Names or IDs',
		name: 'objects',
		type: 'multiOptions',
		typeOptions: objectOptions,
		required: true,
		default: [],
		description:
			'Objects to search, such as people and companies. Choose from the list, or specify object slugs or IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['search'],
			},
		},
	},
	{
		displayName: 'Limit',
		// Not named limit, as the linter requires a default of 50 for that name
		name: 'searchLimit',
		type: 'number',
		typeOptions: {
			minValue: 1,
			// Attio's search endpoint returns at most 25 results and has no paging
			maxValue: 25,
		},
		default: 25,
		description: 'Max number of results to return',
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['search'],
			},
		},
	},
	{
		displayName: 'Search As',
		name: 'searchAs',
		type: 'options',
		noDataExpression: true,
		default: 'workspace',
		options: [
			{
				name: 'Workspace',
				value: 'workspace',
				description: 'Return every matching record',
			},
			{
				name: 'Workspace Member',
				value: 'workspaceMember',
				description: 'Only return the records a workspace member can see',
			},
		],
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['search'],
			},
		},
	},
	{
		displayName: 'Workspace Member',
		name: 'workspaceMember',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. jane@acme.com',
		description: 'ID or email address of the workspace member to search as',
		displayOptions: {
			show: {
				resource: ['record'],
				operation: ['search'],
				searchAs: ['workspaceMember'],
			},
		},
	},
];
