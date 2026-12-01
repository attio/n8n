import type { IDataObject, IExecuteSingleFunctions, IHttpRequestOptions } from 'n8n-workflow';
import { invalidValueError, isUuid } from '../../shared/validation';

export async function buildConnectFolderBody(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const recordId = (
		this.getNodeParameter('record', undefined, { extractValue: true }) as string
	).trim();
	if (!isUuid(recordId)) {
		throw invalidValueError.call(
			this,
			'record ID',
			recordId,
			'Use a record ID, for example bf071e1f-6035-429d-b874-d83ea64ea13b',
		);
	}

	// Attio doesn't check the folder exists when an access token connects it, so an empty ID
	// would leave a broken folder on the record
	const folderId = (this.getNodeParameter('folderId') as string).trim();
	if (!folderId) {
		throw invalidValueError.call(
			this,
			'folder ID',
			folderId,
			'Enter the ID of the folder to connect',
		);
	}

	const storageProvider = this.getNodeParameter('storageProvider') as string;

	// Unlike most Attio endpoints, this one takes its fields without a `data` wrapper
	const body: IDataObject = {
		object: this.getNodeParameter('object') as string,
		record_id: recordId,
		file_type: 'connected-folder',
		storage_provider: storageProvider,
		external_provider_file_id: folderId,
	};

	// Attio requires a drive ID for OneDrive and rejects one for other providers
	if (storageProvider === 'microsoft-onedrive') {
		const driveId = (this.getNodeParameter('driveId') as string).trim();
		if (!driveId) {
			throw invalidValueError.call(
				this,
				'drive ID',
				driveId,
				'Enter the ID of the OneDrive drive that holds the folder',
			);
		}
		body.microsoft_drive_id = driveId;
	}

	requestOptions.body = body;

	return requestOptions;
}
