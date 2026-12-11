import {
	NodeOperationError,
	type IDataObject,
	type IExecuteSingleFunctions,
	type IHttpRequestOptions,
} from 'n8n-workflow';
import { invalidValueError, isEmail, isUuid } from '../../shared/validation';

// Objects come from the picker as a list, or from an expression as a list or comma-separated text
function toObjects(this: IExecuteSingleFunctions, value: string[] | string): string[] {
	const objects = (typeof value === 'string' ? value.split(',') : value)
		.map((object) => object.trim())
		.filter((object) => object !== '');

	if (objects.length === 0) {
		throw new NodeOperationError(this.getNode(), 'No objects to search', {
			description: 'Choose at least one object under "Object Names or IDs"',
			itemIndex: this.getItemIndex(),
		});
	}

	return objects;
}

function toRequestAs(this: IExecuteSingleFunctions): IDataObject {
	if (this.getNodeParameter('searchAs') === 'workspace') return { type: 'workspace' };

	const member = (this.getNodeParameter('workspaceMember') as string).trim();
	if (isEmail(member)) return { type: 'workspace-member', email_address: member };
	if (isUuid(member)) return { type: 'workspace-member', workspace_member_id: member };

	throw invalidValueError.call(
		this,
		'workspace member',
		member,
		'Use a workspace member ID or email address',
	);
}

export async function buildRecordSearchBody(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	requestOptions.body = {
		query: this.getNodeParameter('query') as string,
		objects: toObjects.call(this, this.getNodeParameter('objects') as string[] | string),
		limit: this.getNodeParameter('searchLimit') as number,
		request_as: toRequestAs.call(this),
	};

	return requestOptions;
}
