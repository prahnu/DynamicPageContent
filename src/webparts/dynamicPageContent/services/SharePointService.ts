import { SPHttpClient } from '@microsoft/sp-http';
import { WebPartContext } from '@microsoft/sp-webpart-base';

export interface IListOption {
	key: string;
	text: string;
}

export interface IFieldOption {
	key: string;
	text: string;
}

export class SharePointService {
	private context: WebPartContext;

	constructor(context: WebPartContext) {
		this.context = context;
	}

	public async getLists(): Promise<IListOption[]> {
		try {
			const response = await this.context.spHttpClient.get(
				`${this.context.pageContext.web.absoluteUrl}/_api/web/lists?$filter=Hidden eq false`,
				SPHttpClient.configurations.v1,
			);
			const data = await response.json();
			return data.value.map((list: any) => ({
				key: list.Id,
				text: list.Title,
			}));
		} catch (error) {
			console.error('Error loading lists:', error);
			throw error;
		}
	}

	public async getColumns(listId: string): Promise<IFieldOption[]> {
		try {
			const response = await this.context.spHttpClient.get(
				`${this.context.pageContext.web.absoluteUrl}/_api/web/lists(guid'${listId}')/fields?$filter=Hidden eq false and ReadOnlyField eq false`,
				SPHttpClient.configurations.v1,
			);
			const data = await response.json();
			return data.value.map((field: any) => ({
				key: field.InternalName,
				text: field.Title,
			}));
		} catch (error) {
			console.error('Error loading columns:', error);
			throw error;
		}
	}

	public async getColumnValues(
		listId: string,
		columnName: string,
		filterColumn?: string,
		filterValue?: string,
	): Promise<IListOption[]> {
		try {
			let url = `${this.context.pageContext.web.absoluteUrl}/_api/web/lists(guid'${listId}')/items?$select=${columnName}&$top=5000`;

			if (filterColumn && filterValue) {
				url += `&$filter=${filterColumn} eq '${filterValue}'`;
			}

			const allItems: any[] = [];
			let nextUrl: string | null = url;

			// Fetch all items with pagination
			while (nextUrl) {
				const response: any = await this.context.spHttpClient.get(nextUrl, SPHttpClient.configurations.v1);
				const data: any = await response.json();

				allItems.push(...data.value);

				// Check if there's a next page
				nextUrl = data['odata.nextLink'] || data['@odata.nextLink'] || null;
			}

			const uniqueValues = Array.from(
				new Set(
					allItems
						.map((item: { [key: string]: unknown }) => item[columnName])
						.filter((v: unknown) => v !== null && v !== undefined),
				),
			);

			return uniqueValues
				.map((value: unknown) => ({
					key: String(value),
					text: String(value),
				}))
				.sort((a, b) => a.text.localeCompare(b.text));
		} catch (error) {
			console.error('Error loading column values:', error);
			throw error;
		}
	}

	public async getMatchingItems(
		listId: string,
		column1: string,
		filterValue1: string,
		column2: string,
		filterValue2: string,
	): Promise<any[]> {
		try {
			const filterQuery = `${column1} eq '${filterValue1}' and ${column2} eq '${filterValue2}'`;
			const allItems: any[] = [];
			let nextUrl: string | null =
				`${this.context.pageContext.web.absoluteUrl}/_api/web/lists(guid'${listId}')/items?$filter=${filterQuery}&$top=5000`;

			// Fetch all items with pagination
			while (nextUrl) {
				const response: any = await this.context.spHttpClient.get(nextUrl, SPHttpClient.configurations.v1);
				const data: any = await response.json();

				allItems.push(...data.value);

				// Check if there's a next page
				nextUrl = data['odata.nextLink'] || data['@odata.nextLink'] || null;
			}

			return allItems;
		} catch (error) {
			console.error('Error loading matching items:', error);
			throw error;
		}
	}

	public async getFilteredItems(
		listId: string,
		column1?: string,
		filterValue1?: string,
		column2?: string,
		filterValue2?: string,
		itemId?: string,
	): Promise<any[]> {
		try {
			const filters: string[] = [];

			if (itemId) {
				filters.push(`Id eq ${itemId}`);
			} else {
				if (filterValue1 && column1) {
					filters.push(`${column1} eq '${filterValue1}'`);
				}
				if (filterValue2 && column2) {
					filters.push(`${column2} eq '${filterValue2}'`);
				}
			}

			const filterQuery = filters.length > 0 ? `&$filter=${filters.join(' and ')}` : '';
			const allItems: any[] = [];
			let nextUrl: string | null =
				`${this.context.pageContext.web.absoluteUrl}/_api/web/lists(guid'${listId}')/items?$select=*&$top=5000${filterQuery}`;

			// Fetch all items with pagination
			while (nextUrl) {
				const response: any = await this.context.spHttpClient.get(nextUrl, SPHttpClient.configurations.v1);
				const data: any = await response.json();

				allItems.push(...data.value);

				// Check if there's a next page
				nextUrl = data['odata.nextLink'] || data['@odata.nextLink'] || null;
			}

			return allItems;
		} catch (error) {
			console.error('Error loading filtered items:', error);
			throw error;
		}
	}
}
