import type { ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';
import { searchObjectRecords } from '../../shared/recordSearch';

export async function searchFileRecords(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const object = this.getCurrentNodeParameter('object') as string | undefined;
	if (!object) return { results: [] };

	return searchObjectRecords(this, object, filter);
}
